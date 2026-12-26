(() => {
  const header = document.getElementById("siteHeader");
  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");
  const goTopBtn = document.getElementById("goTopBtn");

  // Header scroll state & Go-to-top visibility
  const onScroll = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle("is-scrolled", y > 12);
    if (goTopBtn) goTopBtn.hidden = y < 380;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (goTopBtn) {
    goTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Mobile Menu Toggle
  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    mainNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("click", (e) => {
      if (
        mainNav.classList.contains("is-open") &&
        !mainNav.contains(e.target) &&
        !menuToggle.contains(e.target)
      ) {
        mainNav.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Hero Slideshow (< > Controls + Dots + Autoplay)
  const heroSlider = document.getElementById("heroSlider");
  const slides = Array.from(document.querySelectorAll(".hero-slide"));
  const dots = Array.from(document.querySelectorAll(".slider-dot"));
  const prevBtn = document.getElementById("heroPrev");
  const nextBtn = document.getElementById("heroNext");
  let activeSlide = 0;
  let slideTimer = null;

  const setSlide = (index) => {
    if (!slides.length) return;
    activeSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const active = i === activeSlide;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", String(!active));
    });
    dots.forEach((dot, i) => {
      const active = i === activeSlide;
      dot.classList.toggle("is-active", active);
      dot.setAttribute("aria-selected", String(active));
    });
  };

  const startAutoSlide = () => {
    stopAutoSlide();
    slideTimer = window.setInterval(() => setSlide(activeSlide + 1), 6500);
  };

  const stopAutoSlide = () => {
    if (slideTimer) {
      window.clearInterval(slideTimer);
      slideTimer = null;
    }
  };

  if (prevBtn) prevBtn.addEventListener("click", () => { setSlide(activeSlide - 1); startAutoSlide(); });
  if (nextBtn) nextBtn.addEventListener("click", () => { setSlide(activeSlide + 1); startAutoSlide(); });
  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      setSlide(Number(dot.dataset.slideTo || 0));
      startAutoSlide();
    });
  });

  if (heroSlider) {
    heroSlider.addEventListener("mouseenter", stopAutoSlide);
    heroSlider.addEventListener("mouseleave", startAutoSlide);
    startAutoSlide();
  }

  // Mobile touch swipe for hero slideshow
  const heroStage = document.querySelector(".hero-stage");
  if (heroStage) {
    let touchStartX = 0;
    heroStage.addEventListener("touchstart", (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });
    heroStage.addEventListener("touchend", (e) => {
      const deltaX = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(deltaX) > 45) {
        setSlide(deltaX < 0 ? activeSlide + 1 : activeSlide - 1);
        startAutoSlide();
      }
    }, { passive: true });
  }

  // Destination & Travel Style Filtering
  const packagesSection = document.getElementById("packages");
  const packageCards = Array.from(document.querySelectorAll(".package-card"));
  const destButtons = Array.from(document.querySelectorAll("[data-dest-filter]"));
  const styleButtons = Array.from(document.querySelectorAll("[data-style-filter]"));
  const activeFilterText = document.getElementById("activeFilterText");
  const clearFilterBtn = document.getElementById("clearFilterBtn");
  const resetFiltersBtn = document.getElementById("resetFiltersBtn");
  const bottomStyleSelect = document.getElementById("bottomStyle");
  const packagesGrid = document.getElementById("packagesGrid");
  const packagesMobileBar = document.getElementById("packagesMobileBar");
  const pkgScrollPrev = document.getElementById("pkgScrollPrev");
  const pkgScrollNext = document.getElementById("pkgScrollNext");

  let currentDest = "all";
  let currentStyle = "all";

  const labelMap = {
    all: "All Packages",
    manali: "Manali",
    shimla: "Shimla",
    chopta: "Chopta & Tungnath",
    uttarakhand: "Uttarakhand (Mussoorie / Rishikesh / Haridwar)",
    offbeat: "Jibhi / Tirthan / Kasol / Kheerganga",
    dharamsala: "Dharamsala",
    honeymoon: "Honeymoon",
    family: "With Family",
    "stranger-batch": "Stranger Batch",
    couple: "Couple",
    solo: "Solo",
    friends: "Friends"
  };

  const applyFilters = (scrollToPackages = false) => {
    let visibleCount = 0;
    packageCards.forEach((card) => {
      const dests = (card.dataset.dest || "").split(",");
      const styles = (card.dataset.styles || "").split(",");
      const matchDest = currentDest === "all" || dests.includes(currentDest);
      const matchStyle = currentStyle === "all" || styles.includes(currentStyle);
      const show = matchDest && matchStyle;
      card.classList.toggle("is-hidden", !show);
      if (show) visibleCount += 1;
    });

    destButtons.forEach((btn) => {
      const val = btn.dataset.destFilter;
      btn.classList.toggle("is-selected", val === currentDest && val !== "all");
      btn.classList.toggle("is-active", val === currentDest && val !== "all");
    });

    styleButtons.forEach((btn) => {
      const val = btn.dataset.styleFilter;
      btn.classList.toggle("is-active", val === currentStyle && val !== "all");
    });

    if (activeFilterText) {
      const parts = [];
      if (currentDest !== "all") parts.push(labelMap[currentDest] || currentDest);
      if (currentStyle !== "all") parts.push(labelMap[currentStyle] || currentStyle);
      activeFilterText.textContent = parts.length
        ? `${parts.join(" • ")} (${visibleCount})`
        : `All Packages (${visibleCount})`;
    }

    if (clearFilterBtn) {
      clearFilterBtn.hidden = currentDest === "all" && currentStyle === "all";
    }

    if (packagesMobileBar) {
      packagesMobileBar.hidden = visibleCount <= 1;
    }

    if (packagesGrid) {
      packagesGrid.scrollTo({ left: 0, behavior: "auto" });
    }

    if (scrollToPackages && packagesSection) {
      packagesSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  if (packagesGrid && pkgScrollPrev && pkgScrollNext) {
    const scrollByCard = (dir) => {
      const visibleCards = Array.from(
        packagesGrid.querySelectorAll(".package-card:not(.is-hidden)")
      );
      if (!visibleCards.length) return;
      const paddingLeft = parseFloat(getComputedStyle(packagesGrid).paddingLeft) || 0;
      const currentLeft = packagesGrid.scrollLeft + paddingLeft;
      let currentIndex = 0;
      let minDist = Infinity;
      visibleCards.forEach((card, i) => {
        const dist = Math.abs(card.offsetLeft - currentLeft);
        if (dist < minDist) {
          minDist = dist;
          currentIndex = i;
        }
      });
      const nextIndex = Math.min(
        visibleCards.length - 1,
        Math.max(0, currentIndex + dir)
      );
      const targetLeft = Math.max(0, visibleCards[nextIndex].offsetLeft - paddingLeft);
      packagesGrid.scrollTo({ left: targetLeft, behavior: "smooth" });
    };
    pkgScrollPrev.addEventListener("click", () => scrollByCard(-1));
    pkgScrollNext.addEventListener("click", () => scrollByCard(1));
  }

  destButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const chosen = btn.dataset.destFilter || "all";
      currentDest = currentDest === chosen && chosen !== "all" ? "all" : chosen;
      applyFilters(true);
    });
  });

  styleButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const chosen = btn.dataset.styleFilter || "all";
      currentStyle = currentStyle === chosen && chosen !== "all" ? "all" : chosen;
      if (bottomStyleSelect && labelMap[chosen] && chosen !== "all") {
        const option = Array.from(bottomStyleSelect.options).find(
          (opt) => opt.value.toLowerCase() === labelMap[chosen].toLowerCase()
        );
        if (option) bottomStyleSelect.value = option.value;
      }
      applyFilters(true);
    });
  });

  const resetAllFilters = () => {
    currentDest = "all";
    currentStyle = "all";
    applyFilters(false);
  };

  if (clearFilterBtn) clearFilterBtn.addEventListener("click", resetAllFilters);
  if (resetFiltersBtn) resetFiltersBtn.addEventListener("click", () => {
    resetAllFilters();
    if (packagesSection) packagesSection.scrollIntoView({ behavior: "smooth" });
  });

  applyFilters(false);

  // Package "Read More Inclusions" Accordions
  document.querySelectorAll(".btn-read-more").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("aria-controls");
      const panel = targetId ? document.getElementById(targetId) : null;
      if (!panel) return;
      const expanded = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!expanded));
      panel.hidden = expanded;
      btn.textContent = expanded ? "+ Read More Inclusions" : "− Hide Inclusions";
    });
  });

  // Pre-fill Bottom Form on Package Enquiry or Other Destination click
  const bottomPackageInput = document.getElementById("bottomPackage");
  const bottomNameInput = document.getElementById("bottomName");
  const enquirySection = document.getElementById("enquiry-form");

  const jumpToEnquiry = (value) => {
    if (bottomPackageInput && value) bottomPackageInput.value = value;
    if (enquirySection) enquirySection.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => {
      if (bottomNameInput) bottomNameInput.focus({ preventScroll: true });
    }, 350);
  };

  document.querySelectorAll(".enquiry-btn").forEach((btn) => {
    btn.addEventListener("click", () => jumpToEnquiry(btn.dataset.package || ""));
  });

  document.querySelectorAll("[data-fill-dest]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      jumpToEnquiry(`${link.dataset.fillDest} Tour Package`);
    });
  });

  // Quote Modal
  const quoteModal = document.getElementById("quoteModal");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const noThanksBtn = document.getElementById("noThanksBtn");
  const modalNameInput = document.getElementById("modalName");

  let modalOpenedOnce = false;

  const openModal = () => {
    if (!quoteModal) return;
    modalOpenedOnce = true;
    quoteModal.hidden = false;
    document.body.style.overflow = "hidden";
    if (modalNameInput) modalNameInput.focus({ preventScroll: true });
  };

  const closeModal = () => {
    if (!quoteModal) return;
    quoteModal.hidden = true;
    document.body.style.overflow = "";
  };

  window.setTimeout(() => {
    if (!modalOpenedOnce && quoteModal && quoteModal.hidden) openModal();
  }, 6000);

  document.querySelectorAll(".open-quote-modal").forEach((btn) => {
    btn.addEventListener("click", openModal);
  });

  if (closeModalBtn) closeModalBtn.addEventListener("click", closeModal);
  if (noThanksBtn) noThanksBtn.addEventListener("click", closeModal);

  if (quoteModal) {
    quoteModal.addEventListener("click", (e) => {
      if (e.target === quoteModal) closeModal();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && quoteModal && !quoteModal.hidden) {
      closeModal();
    }
  });

  // Scoped Validation for All 3 Lead Forms (Zero cross-talk)
  const attachFormValidation = (form) => {
    if (!form) return;
    const nameInput = form.querySelector('input[name="name"]');
    const phoneInput = form.querySelector('input[type="tel"]');

    if (nameInput) {
      nameInput.addEventListener("input", () => {
        nameInput.value = nameInput.value.replace(/[^A-Za-z\s]/g, "");
      });
    }

    if (phoneInput) {
      phoneInput.addEventListener("input", () => {
        phoneInput.value = phoneInput.value.replace(/\D/g, "").slice(0, 10);
      });
    }

    const getFieldError = (input) => {
      const val = input.value.trim();
      if (input.hasAttribute("required") && !val) {
        return "This field is required.";
      }
      if (input.name === "name" && !/^[A-Za-z\s]{2,}$/.test(val)) {
        return "Please enter letters only (minimum 2 characters).";
      }
      if (input.type === "tel" && !/^\d{10}$/.test(val)) {
        return "Please enter an exact 10-digit phone number (numbers only).";
      }
      if (input.type === "email" && val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        return "Please enter a valid email address.";
      }
      if (input.type === "number" && val && Number(val) < 1) {
        return "Please enter at least 1 traveler.";
      }
      return "";
    };

    form.querySelectorAll(".form-group").forEach((group) => {
      const input = group.querySelector("input, select, textarea");
      const err = group.querySelector(".field-error");
      if (!input || !err) return;
      input.addEventListener("input", () => {
        input.setCustomValidity("");
        if (group.classList.contains("has-error")) {
          group.classList.remove("has-error");
          err.textContent = "";
        }
      });
    });

    form.addEventListener(
      "invalid",
      (e) => {
        const input = e.target;
        const group = input.closest(".form-group");
        const err = group ? group.querySelector(".field-error") : null;
        if (!group || !err) return;
        const msg = getFieldError(input) || input.validationMessage;
        group.classList.add("has-error");
        err.textContent = msg;
      },
      true
    );

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let isValid = true;
      const statusBox = form.querySelector(".form-status");
      if (statusBox) {
        statusBox.textContent = "";
        statusBox.classList.remove("is-success");
      }

      form.querySelectorAll(".form-group").forEach((group) => {
        const input = group.querySelector("input, select, textarea");
        const err = group.querySelector(".field-error");
        if (!input || !err) return;

        const msg = getFieldError(input);
        group.classList.toggle("has-error", Boolean(msg));
        err.textContent = msg;
        if (msg) isValid = false;
      });

      if (isValid) {
        if (statusBox) {
          statusBox.classList.add("is-success");
          statusBox.textContent = "Submitting your enquiry...";
        }
        form.submit();
      }
    });
  };

  document.querySelectorAll(".lead-form").forEach(attachFormValidation);
})();
