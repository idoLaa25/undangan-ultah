(function () {
  "use strict";

  const cfg = window.INVITATION_CONFIG || {};
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // =========================================================================
  // 1. PARSE ?to= SEBAGAI TEKS BIASA (textContent, bukan HTML)
  // =========================================================================
  function getGuestNameFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get("to");
    if (!raw) return "Sahabat Kecil";
    const cleaned = raw.trim();
    return cleaned.length > 0 ? cleaned : "Sahabat Kecil";
  }

  const guestName = getGuestNameFromUrl();
  const guestNameEl = document.getElementById("guest-name");
  const rsvpNameInput = document.getElementById("rsvp-name");

  if (guestNameEl) {
    guestNameEl.textContent = guestName;
  }
  if (rsvpNameInput && guestName !== "Sahabat Kecil") {
    rsvpNameInput.value = guestName;
  }

  // =========================================================================
  // 2. ISI DATA DARI config.js
  // =========================================================================
  function setText(id, value) {
    const el = document.getElementById(id);
    if (el && value !== undefined && value !== null) {
      el.textContent = String(value);
    }
  }

  setText("cover-theme", cfg.eventTheme || "Dunia Balok Ceria");
  setText("cover-child-name", cfg.childNickname || "Athira Ardillah");
  setText("child-age", cfg.childAge || 6);
  setText("profile-heading", cfg.childNickname || "Athira Ardillah");
  setText("child-tagline", cfg.childTagline || "");
  setText("event-date", cfg.eventDateDisplay || "Kamis, 11 Februari 2027");
  setText("event-time", cfg.eventTimeDisplay || "");
  setText("venue-name", cfg.venueName || "");
  setText("venue-address", cfg.venueAddress || "");
  setText("dress-code", cfg.dressCode || "");

  const mapsLink = document.getElementById("maps-link");
  if (mapsLink && cfg.mapsUrl) {
    mapsLink.href = cfg.mapsUrl;
  }

  // Ayat Al-Qur'an (Doa untuk Anak)
  const verseBox = document.getElementById("quran-verse-box");
  if (cfg.quranVerse && cfg.quranVerse.text) {
    setText("quran-text", cfg.quranVerse.text);
    setText("quran-source", cfg.quranVerse.source || "");
  } else if (verseBox) {
    verseBox.hidden = true;
  }

  // Foto Utama Anak (bingkai oval); sembunyikan jika gagal dimuat
  const profileStage = document.getElementById("profile-stage");
  const profilePhoto = document.getElementById("profile-photo");
  if (profilePhoto && profileStage) {
    if (cfg.childPhoto) {
      profilePhoto.src = cfg.childPhoto;
      profilePhoto.alt = "Foto " + (cfg.childNickname || "anak");
      profilePhoto.onerror = function () {
        profileStage.hidden = true;
      };
    } else {
      profileStage.hidden = true;
    }
  }

  // Gambar karakter Roblox referensi/ref-1.png .. ref-5.png; sembunyikan jika gagal dimuat
  function bindRefImage(id, src) {
    const el = document.getElementById(id);
    if (!el || !src) return;
    el.src = src;
    el.hidden = false;
    el.onerror = function () {
      el.hidden = true;
    };
  }

  const refs = cfg.animationRefs || {};
  bindRefImage("ref-cover", refs.cover);
  bindRefImage("ref-title", refs.title);
  bindRefImage("ref-countdown", refs.countdown);
  bindRefImage("ref-gallery", refs.gallery);
  bindRefImage("ref-closing", refs.closing);

  // Cerita Singkat / Momen Kenangan
  const storySection = document.getElementById("story-section");
  const storyTimeline = document.getElementById("story-timeline");
  const storyPhotoWrap = document.getElementById("story-photo-wrap");
  const storyPhoto = document.getElementById("story-photo");

  if (cfg.story && Array.isArray(cfg.story.items) && cfg.story.items.length > 0) {
    setText("story-eyebrow", cfg.story.eyebrow || "Cerita Kecil");
    setText("story-heading", cfg.story.title || "Perjalanan Menuju 6 Tahun");

    if (storyPhoto && storyPhotoWrap) {
      if (cfg.story.photo) {
        storyPhoto.src = cfg.story.photo;
        storyPhoto.alt = cfg.story.photoCaption || "Momen kenangan";
        storyPhoto.onerror = function () {
          storyPhotoWrap.hidden = true;
        };
      } else {
        storyPhotoWrap.hidden = true;
      }
    }

    if (storyTimeline) {
      cfg.story.items.forEach(function (item) {
        const article = document.createElement("article");
        article.className = "story-item";

        const heading = document.createElement("h3");
        heading.className = "story-item-heading";
        heading.textContent = item.heading || "";

        const text = document.createElement("p");
        text.className = "story-item-text";
        text.textContent = item.text || "";

        article.appendChild(heading);
        article.appendChild(text);
        storyTimeline.appendChild(article);
      });
    }
  } else if (storySection) {
    storySection.hidden = true;
  }

  // =========================================================================
  // 3. CONFETTI / LEDAKAN MERCON RINGAN (CANVAS)
  // =========================================================================
  const confettiCanvas = document.getElementById("confetti-canvas");
  const ctx = confettiCanvas ? confettiCanvas.getContext("2d") : null;
  let particles = [];
  let animFrameId = null;

  function resizeCanvas() {
    if (!confettiCanvas) return;
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  function launchConfetti(originX, originY, count) {
    if (prefersReducedMotion || !ctx || !confettiCanvas) return;
    const colors = ["#F472B6", "#C4B5FD", "#6EE7B7", "#FDE68A", "#DB2777"];
    const total = count || 48;
    const cx = originX !== undefined ? originX : confettiCanvas.width / 2;
    const cy = originY !== undefined ? originY : confettiCanvas.height * 0.45;

    for (let i = 0; i < total; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 7;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.5,
        size: 6 + Math.random() * 6,
        color: colors[i % colors.length],
        life: 1,
        decay: 0.014 + Math.random() * 0.01
      });
    }

    if (!animFrameId) {
      renderConfetti();
    }
  }

  function renderConfetti() {
    if (!ctx || !confettiCanvas) return;
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    particles = particles.filter(function (p) {
      return p.life > 0;
    });

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.18;
      p.life -= p.decay;

      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    }

    ctx.globalAlpha = 1;
    if (particles.length > 0) {
      animFrameId = requestAnimationFrame(renderConfetti);
    } else {
      animFrameId = null;
    }
  }

  // =========================================================================
  // 4. MUSIK LATAR (HTML5 <audio> + Web Audio Music-Box Fallback)
  // =========================================================================
  const audioEl = document.getElementById("bg-audio");
  const musicFab = document.getElementById("music-fab");
  const musicIconWrap = document.getElementById("music-icon-wrap");
  const musicLabel = document.getElementById("music-label");

  let isMusicPlaying = false;
  let useSynthFallback = false;
  let audioCtx = null;
  let synthTimer = null;
  let noteStep = 0;

  const musicBoxNotes = [523.25, 659.25, 783.99, 659.25, 880.0, 783.99, 659.25, 587.33];

  function setupAudioSources() {
    if (!audioEl || !Array.isArray(cfg.musicSources) || cfg.musicSources.length === 0) return;
    audioEl.src = cfg.musicSources[0];
    audioEl.load();
  }
  setupAudioSources();

  function playMusicBoxStep() {
    if (!audioCtx || !isMusicPlaying) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(musicBoxNotes[noteStep % musicBoxNotes.length], now);
    noteStep += 1;

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.055, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.7);
  }

  function startSynthFallback() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    useSynthFallback = true;
    isMusicPlaying = true;
    updateMusicButton();
    if (!synthTimer) {
      playMusicBoxStep();
      synthTimer = setInterval(playMusicBoxStep, 520);
    }
  }

  function stopSynthFallback() {
    if (synthTimer) {
      clearInterval(synthTimer);
      synthTimer = null;
    }
    if (audioCtx && audioCtx.state === "running") {
      audioCtx.suspend();
    }
  }

  function startMusic() {
    if (!audioEl || !cfg.musicSources || cfg.musicSources.length === 0) {
      startSynthFallback();
      return;
    }

    audioEl.volume = 0.85;
    const playPromise = audioEl.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(function () {
          useSynthFallback = false;
          isMusicPlaying = true;
          updateMusicButton();
        })
        .catch(function () {
          isMusicPlaying = false;
          updateMusicButton();
        });
    } else {
      isMusicPlaying = true;
      updateMusicButton();
    }
  }

  function toggleMusic() {
    if (isMusicPlaying) {
      isMusicPlaying = false;
      if (useSynthFallback) {
        stopSynthFallback();
      } else if (audioEl) {
        audioEl.pause();
      }
      updateMusicButton();
    } else {
      if (useSynthFallback) {
        startSynthFallback();
      } else {
        startMusic();
      }
    }
  }

  function updateMusicButton() {
    if (!musicFab || !musicIconWrap || !musicLabel) return;
    musicFab.setAttribute("aria-pressed", String(isMusicPlaying));
    musicFab.setAttribute("aria-label", isMusicPlaying ? "Jeda musik latar" : "Putar musik latar");
    musicLabel.textContent = isMusicPlaying ? "Jeda Musik" : "Putar Musik";

    if (isMusicPlaying) {
      musicIconWrap.innerHTML =
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
    } else {
      musicIconWrap.innerHTML =
        '<svg class="music-fab__play-icon" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
    }
  }

  if (musicFab) {
    musicFab.addEventListener("click", toggleMusic);
  }

  // =========================================================================
  // 5. BUKA UNDANGAN (KADO KUBUS + LEDAKAN MERCON -> KONTEN)
  // =========================================================================
  const coverEl = document.getElementById("cover");
  const mainEl = document.getElementById("main-content");
  const openBtn = document.getElementById("open-invitation-btn");
  const giftCubeWrap = document.getElementById("gift-cube-wrap");

  function revealInvitation() {
    if (!coverEl || !mainEl) return;
    startMusic();

    if (prefersReducedMotion) {
      coverEl.classList.add("is-hidden");
      mainEl.classList.remove("is-hidden");
      if (musicFab) musicFab.classList.remove("is-hidden");
      observeReveals();
      return;
    }

    coverEl.classList.add("is-opening");

    // Ledakan mercon confetti tepat dari tengah kado
    if (giftCubeWrap) {
      const rect = giftCubeWrap.getBoundingClientRect();
      launchConfetti(rect.left + rect.width / 2, rect.top + rect.height * 0.42, 72);
    } else {
      launchConfetti(window.innerWidth / 2, window.innerHeight * 0.4, 72);
    }

    setTimeout(function () {
      coverEl.classList.add("is-hidden");
      mainEl.classList.remove("is-hidden");
      if (musicFab) musicFab.classList.remove("is-hidden");
      window.scrollTo({ top: 0, behavior: "auto" });
      observeReveals();
      launchConfetti(window.innerWidth / 2, window.innerHeight * 0.28, 44);
    }, 680);
  }

  if (openBtn) {
    openBtn.addEventListener("click", revealInvitation);
  }

  function observeReveals() {
    const items = document.querySelectorAll(".reveal, .gallery-item");
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      items.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    items.forEach(function (el) {
      observer.observe(el);
    });
  }

  // =========================================================================
  // 6. HITUNG MUNDUR
  // =========================================================================
  const cdDays = document.getElementById("cd-days");
  const cdHours = document.getElementById("cd-hours");
  const cdMins = document.getElementById("cd-mins");
  const cdSecs = document.getElementById("cd-secs");
  const cdGrid = document.getElementById("countdown-grid");
  const afterBanner = document.getElementById("after-event-banner");
  const targetTime = new Date(cfg.eventDateISO || "2027-02-11T15:30:00+07:00").getTime();

  setText("after-event-title", cfg.afterEventTitle || "Terima Kasih!");
  setText("after-event-message", cfg.afterEventMessage || "");

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function updateCountdown() {
    const diff = targetTime - Date.now();
    if (isNaN(targetTime) || diff <= 0) {
      if (cdGrid) cdGrid.hidden = true;
      if (afterBanner) afterBanner.hidden = false;
      return false;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    if (cdDays) cdDays.textContent = pad2(days);
    if (cdHours) cdHours.textContent = pad2(hours);
    if (cdMins) cdMins.textContent = pad2(mins);
    if (cdSecs) cdSecs.textContent = pad2(secs);
    return true;
  }

  if (updateCountdown()) {
    const timer = setInterval(function () {
      if (!updateCountdown()) {
        clearInterval(timer);
      }
    }, 1000);
  }

  // =========================================================================
  // 7. RSVP VIA WHATSAPP + CONFETTI
  // =========================================================================
  const btnHadir = document.getElementById("btn-hadir");
  const btnTidak = document.getElementById("btn-tidak");
  const countGroup = document.getElementById("guest-count-group");
  const countMinus = document.getElementById("count-minus");
  const countPlus = document.getElementById("count-plus");
  const countVal = document.getElementById("count-value");
  const rsvpForm = document.getElementById("rsvp-form");
  const rsvpFeedback = document.getElementById("rsvp-feedback");

  let isAttending = true;
  let guestCount = 2;

  function setAttendance(attending) {
    isAttending = attending;
    if (btnHadir) btnHadir.setAttribute("aria-pressed", String(attending));
    if (btnTidak) btnTidak.setAttribute("aria-pressed", String(!attending));
    if (countGroup) countGroup.hidden = !attending;
  }

  if (btnHadir) btnHadir.addEventListener("click", function () { setAttendance(true); });
  if (btnTidak) btnTidak.addEventListener("click", function () { setAttendance(false); });

  if (countMinus) {
    countMinus.addEventListener("click", function () {
      if (guestCount > 1) {
        guestCount -= 1;
        if (countVal) countVal.textContent = String(guestCount);
      }
    });
  }

  if (countPlus) {
    countPlus.addEventListener("click", function () {
      if (guestCount < 10) {
        guestCount += 1;
        if (countVal) countVal.textContent = String(guestCount);
      }
    });
  }

  if (rsvpForm) {
    rsvpForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const name = (rsvpNameInput ? rsvpNameInput.value.trim() : "") || guestName;
      const waNumber = String(cfg.rsvpWhatsappNumber || "").replace(/[^0-9]/g, "");

      let message = "";
      if (isAttending) {
        message =
          "Halo! Saya " +
          name +
          " mengonfirmasi HADIR di ulang tahun ke-" +
          (cfg.childAge || 6) +
          " " +
          (cfg.childNickname || "Athira Ardillah") +
          " (jumlah: " +
          guestCount +
          " orang). Sampai jumpa!";
        launchConfetti(window.innerWidth / 2, window.innerHeight * 0.55, 64);
      } else {
        message =
          "Halo! Saya " +
          name +
          " mohon maaf BELUM BISA HADIR di ulang tahun ke-" +
          (cfg.childAge || 6) +
          " " +
          (cfg.childNickname || "Athira Ardillah") +
          ". Selamat ulang tahun dan semoga acaranya lancar!";
      }

      if (rsvpFeedback) {
        rsvpFeedback.hidden = false;
        rsvpFeedback.textContent = isAttending
          ? "Hore! Mengarahkan ke WhatsApp untuk konfirmasi kehadiran..."
          : "Terima kasih kabarnya! Mengarahkan ke WhatsApp...";
      }

      const waUrl = "https://wa.me/" + waNumber + "?text=" + encodeURIComponent(message);
      window.open(waUrl, "_blank", "noopener,noreferrer");
    });
  }

  // =========================================================================
  // 8. MINI GAME: KETUK BALOK
  // =========================================================================
  const blockArena = document.getElementById("block-arena");
  const blockScoreEl = document.getElementById("block-score");
  let blockScore = 0;

  const blockThemes = [
    { cls: "tap-block--pink", label: "Pink" },
    { cls: "tap-block--lavender", label: "Ungu" },
    { cls: "tap-block--mint", label: "Mint" },
    { cls: "tap-block--yellow", label: "Kuning" },
    { cls: "tap-block--pink", label: "Ceria" },
    { cls: "tap-block--mint", label: "Main!" }
  ];

  if (blockArena) {
    blockThemes.forEach(function (item) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tap-block " + item.cls;
      btn.textContent = item.label;
      btn.setAttribute("aria-label", "Ketuk balok " + item.label);

      btn.addEventListener("click", function () {
        blockScore += 1;
        if (blockScoreEl) blockScoreEl.textContent = String(blockScore);
        const rect = btn.getBoundingClientRect();
        launchConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 24);
      });

      blockArena.appendChild(btn);
    });
  }

  // =========================================================================
  // 9. GALERI KOLASE + LIGHTBOX GESER & TUTUP
  // =========================================================================
  const galleryGrid = document.getElementById("gallery-grid");
  const gallerySection = document.getElementById("gallery-section");
  const modal = document.getElementById("gallery-modal");
  const modalDialog = document.getElementById("modal-dialog");
  const modalImg = document.getElementById("modal-img");
  const modalCaption = document.getElementById("modal-caption");
  const modalCounter = document.getElementById("modal-counter");
  const modalPrevBtn = document.getElementById("modal-prev-btn");
  const modalNextBtn = document.getElementById("modal-next-btn");
  const modalCloseBtn = document.getElementById("modal-close-btn");

  const galleryItems = Array.isArray(cfg.gallery) ? cfg.gallery.slice(0, 5) : [];
  const loadedGalleryItems = [];
  let currentModalIndex = 0;

  function updateModalView() {
    if (loadedGalleryItems.length === 0 || !modalImg || !modalCaption) return;
    const item = loadedGalleryItems[currentModalIndex];
    modalImg.src = item.src;
    modalImg.alt = item.caption || "Foto galeri";
    modalCaption.textContent = item.caption || "";
    if (modalCounter) {
      modalCounter.textContent = (currentModalIndex + 1) + " / " + loadedGalleryItems.length;
    }
  }

  function stepModal(delta) {
    if (loadedGalleryItems.length === 0) return;
    currentModalIndex = (currentModalIndex + delta + loadedGalleryItems.length) % loadedGalleryItems.length;
    updateModalView();
  }

  if (galleryItems.length === 0 && gallerySection) {
    gallerySection.hidden = true;
  } else if (galleryGrid) {
    galleryItems.forEach(function (item, idx) {
      if (!item.src) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gallery-item";
      btn.style.setProperty("--stagger-delay", (idx * 90) + "ms");
      btn.setAttribute("aria-label", item.caption || "Foto galeri " + (idx + 1));

      const img = document.createElement("img");
      img.src = item.src;
      img.alt = item.caption || "Momen ulang tahun";
      img.loading = "lazy";

      const itemRecord = { src: item.src, caption: item.caption || "" };
      loadedGalleryItems.push(itemRecord);

      img.onerror = function () {
        btn.hidden = true;
        const removeIdx = loadedGalleryItems.indexOf(itemRecord);
        if (removeIdx !== -1) loadedGalleryItems.splice(removeIdx, 1);
      };

      btn.appendChild(img);

      if (item.caption) {
        const cap = document.createElement("span");
        cap.className = "gallery-caption-bar";
        cap.textContent = item.caption;
        btn.appendChild(cap);
      }

      btn.addEventListener("click", function () {
        if (!modal) return;
        const activeIdx = loadedGalleryItems.indexOf(itemRecord);
        if (activeIdx === -1) return;
        currentModalIndex = activeIdx;
        updateModalView();
        modal.hidden = false;
      });

      galleryGrid.appendChild(btn);
    });
  }

  function closeModal() {
    if (modal) modal.hidden = true;
  }

  if (modalPrevBtn) modalPrevBtn.addEventListener("click", function () { stepModal(-1); });
  if (modalNextBtn) modalNextBtn.addEventListener("click", function () { stepModal(1); });
  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeModal);
  if (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeModal();
    });
  }

  // Dukungan geser sentuh (swipe kiri/kanan) pada lightbox
  let touchStartX = 0;
  if (modalDialog) {
    modalDialog.addEventListener("touchstart", function (e) {
      if (e.changedTouches && e.changedTouches[0]) {
        touchStartX = e.changedTouches[0].clientX;
      }
    }, { passive: true });

    modalDialog.addEventListener("touchend", function (e) {
      if (e.changedTouches && e.changedTouches[0]) {
        const diffX = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(diffX) > 40) {
          stepModal(diffX < 0 ? 1 : -1);
        }
      }
    }, { passive: true });
  }

  document.addEventListener("keydown", function (e) {
    if (!modal || modal.hidden) return;
    if (e.key === "Escape") closeModal();
    if (e.key === "ArrowLeft") stepModal(-1);
    if (e.key === "ArrowRight") stepModal(1);
  });
})();