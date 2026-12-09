// App Screenshots Auto-Rotating Carousel
(() => {
  const carousel = document.getElementById("screenshot-carousel");
  if (!carousel) return;

  const slides = Array.from(carousel.querySelectorAll(".carousel-slide"));
  const prevBtn = carousel.querySelector(".carousel-arrow--prev");
  const nextBtn = carousel.querySelector(".carousel-arrow--next");
  const dotsContainer = carousel.querySelector(".carousel-dots");
  const titleEl = document.getElementById("carousel-title");
  const descEl = document.getElementById("carousel-desc");
  const counterEl = document.getElementById("carousel-counter");
  const toggleBtn = document.getElementById("carousel-toggle");

  const total = slides.length;
  const AUTO_INTERVAL_MS = 4000;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let activeIndex = 0;
  let isPausedByUser = prefersReducedMotion;
  let isHoveredOrFocused = false;
  let timerId = null;

  // Build indicator dots
  const dots = slides.map((slide, idx) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "carousel-dot";
    dot.setAttribute("role", "tab");
    dot.setAttribute("aria-label", `Show screenshot ${idx + 1}: ${slide.dataset.title}`);
    dot.addEventListener("click", () => goTo(idx, true));
    dotsContainer.appendChild(dot);
    return dot;
  });

  function render() {
    slides.forEach((slide, idx) => {
      const offset = (idx - activeIndex + total) % total;
      let pos = "hidden";
      if (offset === 0) pos = "center";
      else if (offset === 1) pos = "next";
      else if (offset === total - 1) pos = "prev";
      else if (offset === 2) pos = "far-next";
      else if (offset === total - 2) pos = "far-prev";
      slide.dataset.pos = pos;
      slide.setAttribute("aria-hidden", pos !== "center");
    });

    dots.forEach((dot, idx) => {
      dot.setAttribute("aria-selected", idx === activeIndex ? "true" : "false");
    });

    const current = slides[activeIndex];
    titleEl.textContent = current.dataset.title || "";
    descEl.textContent = current.dataset.desc || "";
    counterEl.textContent = `${activeIndex + 1} / ${total}`;
  }

  function stopTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function startTimer() {
    stopTimer();
    if (!isPausedByUser && !isHoveredOrFocused) {
      timerId = setInterval(() => {
        activeIndex = (activeIndex + 1) % total;
        render();
      }, AUTO_INTERVAL_MS);
    }
  }

  function updateToggleButton() {
    toggleBtn.textContent = isPausedByUser ? "Play" : "Pause";
    toggleBtn.setAttribute("aria-pressed", String(isPausedByUser));
  }

  function goTo(index, resetTimer = false) {
    activeIndex = (index + total) % total;
    render();
    if (resetTimer) startTimer();
  }

  // Click adjacent screenshots to navigate directly
  slides.forEach((slide, idx) => {
    slide.addEventListener("click", () => {
      if (idx !== activeIndex) goTo(idx, true);
    });
  });

  prevBtn.addEventListener("click", () => goTo(activeIndex - 1, true));
  nextBtn.addEventListener("click", () => goTo(activeIndex + 1, true));

  toggleBtn.addEventListener("click", () => {
    isPausedByUser = !isPausedByUser;
    updateToggleButton();
    if (isPausedByUser) stopTimer();
    else startTimer();
  });

  // Pause on hover or keyboard focus
  carousel.addEventListener("mouseenter", () => {
    isHoveredOrFocused = true;
    stopTimer();
  });
  carousel.addEventListener("mouseleave", () => {
    isHoveredOrFocused = false;
    startTimer();
  });
  carousel.addEventListener("focusin", () => {
    isHoveredOrFocused = true;
    stopTimer();
  });
  carousel.addEventListener("focusout", (e) => {
    if (!carousel.contains(e.relatedTarget)) {
      isHoveredOrFocused = false;
      startTimer();
    }
  });

  // Keyboard navigation when focused
  carousel.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(activeIndex - 1, true);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(activeIndex + 1, true);
    }
  });

  // Touch swipe support for mobile
  let touchStartX = 0;
  carousel.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].clientX;
    stopTimer();
  }, { passive: true });
  carousel.addEventListener("touchend", (e) => {
    const deltaX = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(deltaX) >= 40) {
      goTo(deltaX < 0 ? activeIndex + 1 : activeIndex - 1, true);
    } else {
      startTimer();
    }
  }, { passive: true });

  render();
  updateToggleButton();
  startTimer();
})();

// Click-to-Zoom Lightbox for Figures, Plots, and Active App Screenshot
(() => {
  const targets = document.querySelectorAll(
    ".how-figure-frame img, .result-figure-frame img, .carousel-slide img"
  );
  if (!targets.length) return;

  const dialog = document.createElement("dialog");
  dialog.className = "lightbox";
  dialog.setAttribute("aria-label", "Enlarged figure view");

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "lightbox-close";
  closeBtn.setAttribute("aria-label", "Close enlarged view");
  closeBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`;

  const figure = document.createElement("figure");
  figure.className = "lightbox-figure";

  const imgEl = document.createElement("img");
  imgEl.className = "lightbox-img";

  const captionEl = document.createElement("figcaption");
  captionEl.className = "lightbox-caption";

  figure.append(imgEl, captionEl);
  dialog.append(closeBtn, figure);
  document.body.appendChild(dialog);

  function openLightbox(src, alt, captionHtml) {
    imgEl.src = src;
    imgEl.alt = alt || "";
    if (captionHtml) {
      captionEl.innerHTML = captionHtml;
      captionEl.hidden = false;
    } else {
      captionEl.textContent = "";
      captionEl.hidden = true;
    }
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  }

  function closeLightbox() {
    if (dialog.open) dialog.close();
  }

  closeBtn.addEventListener("click", closeLightbox);
  dialog.addEventListener("click", (e) => {
    // Clicking the backdrop outside the figure closes the lightbox
    if (e.target === dialog) closeLightbox();
  });

  targets.forEach((img) => {
    const isCarouselImg = Boolean(img.closest(".carousel-slide"));
    if (!isCarouselImg) {
      img.tabIndex = 0;
      img.setAttribute("role", "button");
      img.setAttribute("aria-haspopup", "dialog");
    }

    function handleActivate() {
      const slide = img.closest(".carousel-slide");
      // In carousel, only enlarge when clicking the active center screenshot
      if (slide && slide.dataset.pos !== "center") return;

      let captionHtml = "";
      if (slide) {
        const t = slide.dataset.title || "";
        const d = slide.dataset.desc || "";
        captionHtml = t ? `<strong>${t}:</strong> ${d}` : d;
      } else {
        const parentFig = img.closest("figure");
        const fc = parentFig && parentFig.querySelector("figcaption");
        if (fc) captionHtml = fc.innerHTML;
      }
      openLightbox(img.currentSrc || img.src, img.alt, captionHtml);
    }

    img.addEventListener("click", handleActivate);
    if (!isCarouselImg) {
      img.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleActivate();
        }
      });
    }
  });
})();
