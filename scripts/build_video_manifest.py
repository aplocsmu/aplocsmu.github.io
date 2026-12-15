#!/usr/bin/env python3
"""Build assets/videos/videos.js from the deployment videos on disk.

GitHub Pages cannot list a directory at runtime, so the page reads this
manifest instead. It is a .js file (not .json) so it also loads when index.html
is opened directly from disk (file://), where browsers block fetch().
Run this script every time you add, rename or remove a video:

    python3 scripts/build_video_manifest.py

File naming convention (inside assets/videos/):

    <Category>_<Place>.mp4      e.g. Transport_SFOTerminalEGate.mp4

<Category> must match one of the keys in CATEGORIES below (case-insensitive).
<Place> becomes the default title, split on capitals and digits
("ChangiTerminal2Arrival" -> "Changi Terminal 2 Arrival", "-2" -> "(2)").
Runs of capitals are split using KNOWN_ACRONYMS ("SMUSOSSB1" -> "SMU SOSS B1");
add new acronyms there. To override a title or add a description, edit
"title" / "description" in videos.js by hand; those edits are kept when the
script is re-run.

Posters (thumbnails) are provided by hand in assets/videos/posters/, named to
match the video: posters/<category>_<place>.png (.jpg / .jpeg / .webp also
accepted). This script never creates or modifies poster files; it only links
them. Videos without a poster still work, the browser shows the first frame.
"""

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VIDEO_DIR = ROOT / "assets" / "videos"
POSTER_DIR = VIDEO_DIR / "posters"
MANIFEST = VIDEO_DIR / "videos.js"
JS_PREFIX = "window.VIDEO_MANIFEST = "
SITE_PREFIX = "assets/videos/"
VIDEO_EXTENSIONS = {".mp4", ".webm", ".mov"}
POSTER_EXTENSIONS = (".png", ".jpg", ".jpeg", ".webp")
IGNORED_FILES = {"teaser.mp4", "teaser2mosaic.mp4", "teaser3mosaic.mp4", "teaser4warmstart.mp4"}

# Display order on the page. Keys are filename prefixes; values are labels.
# Matching ignores case, so "FoodBeverage_..." maps to "foodbeverage".
CATEGORIES = {
    "hospital": "Hospital",
    "foodbeverage": "Food & Beverage",
    "retail": "Retail",
    "transport": "Transport",
    "eventhall": "Event Hall",
    "library": "Library",
    "studyspace": "Study Space",
    "publiclounge": "Public Lounge",
    "userloc": "User Localization",
}

# Which panel each category appears in on the page. Anything not listed here
# goes to the AP Localization panel ("ap").
CATEGORY_GROUPS = {
    "userloc": "user",
}


def split_name(stem):
    category, sep, place = stem.partition("_")
    category = category.lower()
    if sep and place and category in CATEGORIES:
        return category, place
    return None, None


# Acronym before a capitalised word | capitalised/lowercase word | acronym (+digits) | number
WORD_RE = re.compile(r"[A-Z]+(?=[A-Z][a-z])|[A-Z]?[a-z]+|[A-Z]+[0-9]*|[0-9]+")

# Peeled off the front of all-caps runs so "SMUSOSSB1" -> "SMU SOSS B1".
KNOWN_ACRONYMS = ["LKCSB", "SCIS", "SOSS", "SMU", "NTU", "NUS", "SOE"]


def split_acronyms(word):
    parts = []
    while True:
        for acr in KNOWN_ACRONYMS:
            rest = word[len(acr):]
            # Only peel when a letter follows, so "SCIS1" stays whole
            if word.startswith(acr) and rest[:1].isalpha():
                parts.append(acr)
                word = rest
                break
        else:
            parts.append(word)
            return parts


def default_title(place):
    place, _, suffix = place.partition("-")
    words = []
    for chunk in place.split("_"):
        for word in WORD_RE.findall(chunk):
            words.extend(split_acronyms(word) if word.isupper() else [word])
    title = " ".join(w[0].upper() + w[1:] for w in words)
    return f"{title} ({suffix})" if suffix else title


def find_poster(stem):
    for ext in POSTER_EXTENSIONS:
        poster = POSTER_DIR / (stem + ext)
        if poster.is_file():
            return SITE_PREFIX + "posters/" + poster.name
    return None


def load_previous():
    if not MANIFEST.exists():
        return {}
    text = MANIFEST.read_text()
    body = text[text.index(JS_PREFIX) + len(JS_PREFIX):].strip().rstrip(";")
    return {entry["src"]: entry for entry in json.loads(body)["videos"]}


def main():
    previous = load_previous()

    videos, skipped, no_poster = [], [], []
    for path in sorted(VIDEO_DIR.iterdir()):
        if not path.is_file() or path.suffix.lower() not in VIDEO_EXTENSIONS:
            continue
        if path.name in IGNORED_FILES:
            continue
        category, place = split_name(path.stem)
        if category is None:
            skipped.append(path.name)
            continue

        src = SITE_PREFIX + path.name
        old = previous.get(src, {})
        entry = {
            "src": src,
            "category": category,
            "title": old.get("title") or default_title(place),
            "description": old.get("description", ""),
        }
        poster = find_poster(path.stem)
        if poster:
            entry["poster"] = poster
        else:
            no_poster.append(path.name)
        videos.append(entry)

    order = list(CATEGORIES)
    videos.sort(key=lambda v: (order.index(v["category"]), v["title"].lower()))

    manifest = {
        "categories": [
            {"id": slug, "label": label, "group": CATEGORY_GROUPS.get(slug, "ap")}
            for slug, label in CATEGORIES.items()
        ],
        "videos": videos,
    }
    MANIFEST.write_text(
        "// Generated by scripts/build_video_manifest.py. Hand edits to title/description are kept.\n"
        + JS_PREFIX + json.dumps(manifest, indent=2, ensure_ascii=False) + ";\n"
    )

    print(f"wrote {MANIFEST.relative_to(ROOT)} with {len(videos)} video(s)")
    for name in no_poster:
        print(f"note: no poster for {name} (expected posters/{Path(name).stem}.png)", file=sys.stderr)
    for name in skipped:
        print(f"warning: skipped {name}: filename does not start with a known category "
              f"({', '.join(CATEGORIES)})", file=sys.stderr)


if __name__ == "__main__":
    main()
