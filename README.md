<div align="center">

# APLoc: Zero-Setup Wi-Fi AP Localization

**Hai Truong**, **Kiat Wee Tan**, **Douglas Toh**, **Rajesh Balan**  
Singapore Management University, Singapore

[![Project Page](https://img.shields.io/badge/Project-Website-2563eb.svg)](https://aplocsmu.github.io/)
[![Status](https://img.shields.io/badge/Status-Under%20Review-6b7280.svg)](#status)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

</div>

Companion project website for **APLoc: Zero-Setup Wi-Fi AP Localization**, hosted on GitHub Pages at [aplocsmu.github.io](https://aplocsmu.github.io/).

> **Status:** This work is currently under peer review. The site currently presents high-level overviews, representative highlights, real-world walkthrough demos, and field evaluation trace videos. Full technical details, paper link, citation, and artifacts will be shared upon publication.

---

## What's on the Site

- **Live Walkthrough Demos:** Side-by-side app tracking and privacy-preserving (face-mosaicked) walkthrough videos with external playback controls (Play/Pause, seek bar, Mute, Fullscreen, and `1×`–`8×` speed controls) that adapt across smartphones, tablets, laptops, and desktop monitors.
- **High-Level Overview & Representative Results:** Concise feature summary, system concept diagrams, and selected evaluation highlights.
- **Interactive Deployment Video Gallery:** Filterable and searchable trace playback across AP localization and user localization field evaluations (`1×`–`4×` speed controls).
- **Android App Screenshots:** Interactive carousel showcasing the on-device tracking and diagnostic views.

---

## Repository Structure

```text
aplocsmu.github.io/
├── index.html                        # Main single-page project website
├── assets/
│   ├── css/style.css                 # Responsive styles (zero external frameworks)
│   ├── js/
│   │   ├── main.js                   # App screenshot carousel logic
│   │   └── video-gallery.js          # Walkthrough player controls & video gallery
│   ├── images/                       # Diagrams, representative plots, screenshots, favicon
│   └── videos/
│       ├── teaser2mosaic.mp4         # Changi Airport walkthrough demo
│       ├── teaser3mosaic.mp4         # SMU multi-floor walkthrough demo
│       ├── teaser4warmstart.mp4      # SMU Floor B1 warm-start & user localization demo
│       ├── <Category>_<Place>.mp4    # Deployment gallery traces
│       ├── posters/                  # Video thumbnail posters
│       └── videos.js                 # Generated gallery manifest (window.VIDEO_MANIFEST)
├── scripts/
│   └── build_video_manifest.py       # Rebuilds assets/videos/videos.js from disk
└── LICENSE                           # MIT License
```

---

## Local Preview

This is a static site with no build step or external dependencies. You can either open `index.html` directly in a browser or serve it locally:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

---

## Maintaining Media Assets

### Deployment Gallery Videos
1. Place `<Category>_<Place>.mp4` in `assets/videos/` (matching a category key in `scripts/build_video_manifest.py`) and an optional matching thumbnail in `assets/videos/posters/`.
2. Regenerate the manifest:
   ```bash
   python3 scripts/build_video_manifest.py
   ```
   *(Manual edits to `title` and `description` in `assets/videos/videos.js` are preserved on re-run.)*

### Walkthrough Video Encoding Guidelines
To stay well within GitHub's file-size limits (< 50 MB recommended) and keep high-speed playback (`2×`–`8×`) smooth without stuttering:
- **Privacy:** Mosaic human faces in real-world camera footage prior to committing.
- **Video settings:** `840×858` (`330:337` aspect ratio), `24 fps`, H.264 (`libx264`), `yuv420p`, `-tune fastdecode`, `-bf 0`, fixed `0.5 s` keyframes (`-g 12 -keyint_min 7 -sc_threshold 0`), `-crf 30`, `-movflags +faststart`.
- **Audio settings:** AAC stereo, `48 kHz`, `96 kbps`.

---

## Post-Publication Checklist

Once the paper is accepted and camera-ready:
- [ ] Uncomment and update the venue badge and Open Graph metadata (`og:title`, `og:description`, `og:image`) in `index.html`.
- [ ] Add header action buttons for **Paper (PDF / arXiv)**, **Code / Artifacts**, and **BibTeX** citation.
- [ ] Remove any temporary review-only restrictions (e.g., search-engine `noindex` rules if enabled).

---

## Contact

For inquiries, please contact the authors at `{qhtruong, williamtan, douglastoh, rajesh}@smu.edu.sg`.

## License

This website repository is released under the [MIT License](LICENSE).