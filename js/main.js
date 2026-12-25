(() => {
  const cfg = window.WEDDING_CONFIG;
  const {
    escapeHtml,
    showToast,
    copyText,
    bindCommonConfig,
    burstGoldConfetti,
    initGoldDust,
    initInteractiveGlow,
    initScrollReveal,
    initScrollProgress,
    initPageTransitions
  } = window.WeddingUtils;

  const WISHES_STORAGE_KEY = "wedding_wishes_v1";
  const AUDIO_PLAYING_KEY = "wedding_audio_playing";
  const AUDIO_TIME_KEY = "wedding_audio_time";
  const COVER_OPENED_KEY = "wedding_opened";

  function initDocumentMeta() {
    document.title = cfg.pageTitle;
    bindCommonConfig(cfg);
  }

  function extractYouTubeId(url) {
    if (!url) return null;
    const match = String(url).match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
    );
    return match ? match[1] : null;
  }

  function createAudioController() {
    const toggleBtn = document.getElementById("audioToggle");
    const statusEl = document.getElementById("audioStatusLabel");
    const titleEl = document.getElementById("audioTitleLabel");
    const bgAudio = document.getElementById("bgMusic");
    const ytId = extractYouTubeId(cfg.youtubeUrl);

    let isPlaying = false;
    let audioCtx = null;
    let chimeTimer = null;
    let ytPlayer = null;
    let ytReady = false;
    let ytPendingPlay = false;

    if (titleEl && cfg.audioTitle) {
      titleEl.textContent = cfg.audioTitle;
    }

    function saveAudioState(playingOverride) {
      const playing = typeof playingOverride === "boolean" ? playingOverride : isPlaying;
      try {
        sessionStorage.setItem(AUDIO_PLAYING_KEY, String(playing));
        if (bgAudio && !Number.isNaN(bgAudio.currentTime)) {
          sessionStorage.setItem(AUDIO_TIME_KEY, String(bgAudio.currentTime));
        }
      } catch {
        // Abaikan jika sessionStorage diblokir
      }
    }

    if (bgAudio && cfg.audioSrc) {
      bgAudio.src = cfg.audioSrc;
      bgAudio.volume = 0.55;

      // Lanjutkan posisi detik terakhir jika halaman dimuat ulang / kembali dari hadiah.html
      const savedTime = parseFloat(sessionStorage.getItem(AUDIO_TIME_KEY) || "0");
      if (!Number.isNaN(savedTime) && savedTime > 0) {
        const restoreTime = () => {
          if (bgAudio.duration && savedTime < bgAudio.duration) {
            bgAudio.currentTime = savedTime;
          }
        };
        if (bgAudio.readyState >= 1) {
          restoreTime();
        } else {
          bgAudio.addEventListener("loadedmetadata", restoreTime, { once: true });
        }
      }

      bgAudio.addEventListener("timeupdate", () => {
        if (!bgAudio.paused) saveAudioState(true);
      });
    }

    window.addEventListener("beforeunload", () => saveAudioState());
    document.addEventListener("click", (e) => {
      if (e.target.closest("a.page-transition-link")) {
        saveAudioState();
      }
    });

    if (ytId && window.location.protocol !== "file:") {
      window.onYouTubeIframeAPIReady = () => {
        ytPlayer = new window.YT.Player("ytPlayerMount", {
          height: "1",
          width: "1",
          videoId: ytId,
          playerVars: { autoplay: 0, controls: 0, loop: 1, playlist: ytId },
          events: {
            onReady: () => {
              ytReady = true;
              if (ytPendingPlay) {
                ytPendingPlay = false;
                ytPlayer.playVideo();
                setUiState(true, "Memutar via YouTube");
              }
            },
            onError: () => {
              ytReady = false;
              if (isPlaying) startFallbackPiano();
            }
          }
        });
      };
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(tag);
    }

    function setUiState(playing, statusText) {
      isPlaying = playing;
      saveAudioState(playing);
      if (toggleBtn) {
        toggleBtn.classList.toggle("is-playing", playing);
        toggleBtn.setAttribute("aria-pressed", String(playing));
      }
      if (statusEl) {
        statusEl.textContent = statusText;
      }
    }

    function playPianoNote(freq) {
      if (!audioCtx) return;
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.055, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 2.7);
    }

    function startFallbackPiano() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtx) audioCtx = new AudioCtx();
      if (audioCtx.state === "suspended") audioCtx.resume();

      const progression = [
        261.63, 329.63, 392.0, 523.25,
        246.94, 392.0, 493.88, 392.0,
        220.0, 329.63, 440.0, 523.25,
        174.61, 261.63, 349.23, 440.0
      ];
      let step = 0;
      clearInterval(chimeTimer);
      playPianoNote(progression[step % progression.length]);
      chimeTimer = setInterval(() => {
        step += 1;
        playPianoNote(progression[step % progression.length]);
      }, 680);

      setUiState(true, "Piano Lembut");
    }

    function stopAll() {
      if (bgAudio) bgAudio.pause();
      if (ytPlayer && ytReady && typeof ytPlayer.pauseVideo === "function") {
        ytPlayer.pauseVideo();
      }
      if (chimeTimer) {
        clearInterval(chimeTimer);
        chimeTimer = null;
      }
      setUiState(false, "Dijeda • Ketuk untuk memutar");
    }

    async function startMusic(showFallbackHint) {
      if (ytId && window.location.protocol !== "file:") {
        if (ytReady && ytPlayer) {
          ytPlayer.playVideo();
          setUiState(true, "Memutar via YouTube");
          return;
        }
        ytPendingPlay = true;
      }

      if (bgAudio && bgAudio.getAttribute("src")) {
        try {
          await bgAudio.play();
          setUiState(true, "Sedang Diputar");
          return;
        } catch {
          // Gunakan piano fallback jika file tidak bisa diputar
        }
      }

      startFallbackPiano();
      if (showFallbackHint) {
        showToast("Memutar melodi piano cadangan.");
      }
    }

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        if (isPlaying) {
          stopAll();
        } else {
          startMusic(true);
        }
      });
    }

    return {
      start: () => startMusic(false),
      resumeIfNeeded: () => {
        if (sessionStorage.getItem(AUDIO_PLAYING_KEY) === "true") {
          startMusic(false);
        }
      }
    };
  }

  function initCover(audioController) {
    const params = new URLSearchParams(window.location.search);
    const guestParam = params.get("to");
    const guestNameEl = document.getElementById("guestName");
    if (guestNameEl && guestParam) {
      guestNameEl.textContent = guestParam;
      const senderInput = document.getElementById("senderName");
      if (senderInput) senderInput.value = guestParam;
    }

    const cover = document.getElementById("cover");
    const openBtn = document.getElementById("openInvitationBtn");

    function unlockInvitation(withAudio, triggerEvent) {
      if (cover) cover.classList.add("is-hidden");
      document.body.classList.remove("cover-locked");
      document.body.classList.add("is-unlocked");
      try {
        sessionStorage.setItem(COVER_OPENED_KEY, "true");
      } catch {
        // Abaikan jika sessionStorage diblokir
      }

      if (triggerEvent) {
        const rect = openBtn ? openBtn.getBoundingClientRect() : null;
        burstGoldConfetti(
          rect ? rect.left + rect.width / 2 : window.innerWidth / 2,
          rect ? rect.top + rect.height / 2 : window.innerHeight / 2
        );
      }

      if (withAudio && audioController) {
        audioController.start();
      }
    }

    // Langsung lewati cover jika sudah pernah dibuka, lewat ?open=1, atau ada #anchor
    let alreadyOpened = false;
    try {
      alreadyOpened = sessionStorage.getItem(COVER_OPENED_KEY) === "true";
    } catch {
      alreadyOpened = false;
    }

    if (alreadyOpened || params.get("open") === "1" || window.location.hash) {
      unlockInvitation(false, false);
      if (audioController) audioController.resumeIfNeeded();
    }

    if (openBtn) {
      openBtn.addEventListener("click", (e) => unlockInvitation(true, e));
    }
  }

  function initHeroParallax() {
    const arch = document.getElementById("heroArchParallax");
    if (!arch) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    window.addEventListener(
      "scroll",
      () => {
        const y = Math.min(window.scrollY, 700);
        arch.style.transform = `translate3d(0, ${(y * 0.14).toFixed(1)}px, 0)`;
      },
      { passive: true }
    );
  }

  function initCountdown() {
    const targetTime = new Date(cfg.weddingDateISO).getTime();
    const daysEl = document.getElementById("cdDays");
    const hoursEl = document.getElementById("cdHours");
    const minutesEl = document.getElementById("cdMinutes");
    const secondsEl = document.getElementById("cdSeconds");
    if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

    let prevSecond = "";
    const pad = (num) => String(Math.max(0, num)).padStart(2, "0");

    function tick() {
      const diff = targetTime - Date.now();
      if (Number.isNaN(targetTime) || diff <= 0) {
        daysEl.textContent = "00";
        hoursEl.textContent = "00";
        minutesEl.textContent = "00";
        secondsEl.textContent = "00";
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      daysEl.textContent = pad(days);
      hoursEl.textContent = pad(hours);
      minutesEl.textContent = pad(minutes);

      const secStr = pad(seconds);
      if (secStr !== prevSecond) {
        prevSecond = secStr;
        secondsEl.textContent = secStr;
        secondsEl.classList.remove("tick-pop");
        void secondsEl.offsetWidth;
        secondsEl.classList.add("tick-pop");
      }
    }

    tick();
    setInterval(tick, 1000);
  }

  function initQuoteAndCouple() {
    const quoteText = document.querySelector('[data-bind="quoteText"]');
    const quoteSource = document.querySelector('[data-bind="quoteSource"]');
    if (quoteText) quoteText.textContent = cfg.quote.text;
    if (quoteSource) quoteSource.textContent = cfg.quote.source;

    const { groom, bride } = cfg.couple;
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setText("groomInitial", groom.shortName.charAt(0).toUpperCase());
    setText("groomFullName", groom.fullName);
    setText("groomChildOrder", groom.childOrder);
    setText("groomParents", groom.parents);
    const groomIg = document.getElementById("groomIg");
    if (groomIg) {
      groomIg.textContent = groom.instagramHandle;
      groomIg.href = groom.instagram;
    }

    setText("brideInitial", bride.shortName.charAt(0).toUpperCase());
    setText("brideFullName", bride.fullName);
    setText("brideChildOrder", bride.childOrder);
    setText("brideParents", bride.parents);
    const brideIg = document.getElementById("brideIg");
    if (brideIg) {
      brideIg.textContent = bride.instagramHandle;
      brideIg.href = bride.instagram;
    }
  }

  function renderLoveStory() {
    const container = document.getElementById("storyTimeline");
    if (!container || !Array.isArray(cfg.loveStory)) return;

    container.innerHTML = cfg.loveStory
      .map(
        (item, idx) => `
      <article class="story-item luxury-frame interactive-glow reveal-child" style="--stagger: ${idx * 130}ms">
        <span class="story-node" aria-hidden="true"></span>
        <span class="story-year">${escapeHtml(item.year)}</span>
        <h3 class="story-title">${escapeHtml(item.title)}</h3>
        <p class="story-desc">${escapeHtml(item.description)}</p>
      </article>
    `
      )
      .join("");
  }

  function buildGoogleCalendarUrl(eventItem) {
    const start = new Date(cfg.weddingDateISO);
    if (Number.isNaN(start.getTime())) return "#";
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
    const fmt = (d) => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const title = `${eventItem.title} — ${cfg.couple.groom.shortName} & ${cfg.couple.bride.shortName}`;
    const details = `${eventItem.title} pada ${eventItem.date} (${eventItem.time})`;
    const location = `${eventItem.venue}, ${eventItem.address}`;
    const qs = new URLSearchParams({
      action: "TEMPLATE",
      text: title,
      dates: `${fmt(start)}/${fmt(end)}`,
      details,
      location
    });
    return `https://calendar.google.com/calendar/render?${qs.toString()}`;
  }

  function renderEvents() {
    const grid = document.getElementById("eventsGrid");
    if (!grid) return;

    grid.innerHTML = cfg.events
      .map(
        (ev, idx) => `
      <article class="event-card luxury-frame interactive-glow reveal-child" style="--stagger: ${idx * 130}ms">
        <div>
          <h3 class="event-title">${escapeHtml(ev.title)}</h3>
          <div class="event-meta">
            <div class="event-meta-row">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="3" y="4" width="18" height="18" rx="3" stroke="currentColor" stroke-width="1.5"/>
                <path d="M16 2V6M8 2V6M3 10H21" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
              <span>${escapeHtml(ev.date)}</span>
            </div>
            <div class="event-meta-row">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.5"/>
                <path d="M12 7V12L15 14" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
              <span>${escapeHtml(ev.time)}</span>
            </div>
            <div class="event-meta-row">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 21C16 17.5 19 14 19 10A7 7 0 1 0 5 10C5 14 8 17.5 12 21Z" stroke="currentColor" stroke-width="1.5"/>
                <circle cx="12" cy="10" r="2.5" stroke="currentColor" stroke-width="1.5"/>
              </svg>
              <div>
                <div class="event-venue">${escapeHtml(ev.venue)}</div>
                <div>${escapeHtml(ev.address)}</div>
              </div>
            </div>
          </div>
        </div>
        <div class="event-actions">
          <a class="btn btn-primary btn-luxe btn-sm" href="${escapeHtml(ev.mapsUrl)}" target="_blank" rel="noopener noreferrer">
            Buka Maps
          </a>
          <a class="btn btn-outline btn-sm" href="${escapeHtml(buildGoogleCalendarUrl(ev))}" target="_blank" rel="noopener noreferrer">
            Simpan Tanggal
          </a>
          <button type="button" class="btn btn-outline btn-sm copy-btn" data-copy="${escapeHtml(ev.address)}" data-label="Alamat">
            Salin Alamat
          </button>
        </div>
      </article>
    `
      )
      .join("");

    const dressBox = document.getElementById("dressCodeBox");
    if (dressBox && cfg.dressCode && Array.isArray(cfg.dressCode.themes)) {
      dressBox.hidden = false;
      dressBox.innerHTML = `
        <span class="dresscode-label">${escapeHtml(cfg.dressCode.label || "Nuansa Busana")}</span>
        <div class="dresscode-pills">
          ${cfg.dressCode.themes.map((t) => `<span class="dresscode-pill">${escapeHtml(t)}</span>`).join("")}
        </div>
      `;
    }
  }

  function renderGallery() {
    const grid = document.getElementById("galleryGrid");
    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightboxImg");
    const lightboxCaption = document.getElementById("lightboxCaption");
    const lightboxClose = document.getElementById("lightboxClose");
    const lightboxPrev = document.getElementById("lightboxPrev");
    const lightboxNext = document.getElementById("lightboxNext");
    let currentIndex = 0;

    if (!grid) return;

    grid.innerHTML = cfg.gallery
      .map(
        (item, idx) => `
      <figure class="gallery-item reveal-child" style="--stagger: ${idx * 100}ms" data-index="${idx}" tabindex="0" role="button" aria-label="Perbesar ${escapeHtml(item.caption)}">
        <img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.alt)}" loading="lazy" />
        <figcaption class="gallery-caption">${escapeHtml(item.caption)}</figcaption>
      </figure>
    `
      )
      .join("");

    function showSlide(index) {
      const total = cfg.gallery.length;
      if (!total) return;
      currentIndex = (index + total) % total;
      const item = cfg.gallery[currentIndex];
      lightboxImg.src = item.src;
      lightboxImg.alt = item.alt;
      lightboxCaption.textContent = `${item.caption} (${currentIndex + 1} / ${total})`;
    }

    function openLightbox(index) {
      if (!lightbox) return;
      showSlide(index);
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
    }

    function closeLightbox() {
      if (!lightbox) return;
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
    }

    grid.querySelectorAll(".gallery-item").forEach((el) => {
      el.addEventListener("click", () => openLightbox(Number(el.dataset.index)));
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(Number(el.dataset.index));
        }
      });
    });

    if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
    if (lightboxPrev) lightboxPrev.addEventListener("click", () => showSlide(currentIndex - 1));
    if (lightboxNext) lightboxNext.addEventListener("click", () => showSlide(currentIndex + 1));
    if (lightbox) {
      lightbox.addEventListener("click", (e) => {
        if (e.target === lightbox) closeLightbox();
      });
    }
    document.addEventListener("keydown", (e) => {
      if (!lightbox || !lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showSlide(currentIndex - 1);
      if (e.key === "ArrowRight") showSlide(currentIndex + 1);
    });
  }

  function initGiftModal() {
    const modal = document.getElementById("giftModal");
    const openBtn = document.getElementById("openGiftModalBtn");
    const closeBtn = document.getElementById("closeGiftModalBtn");
    const bankList = document.getElementById("modalBankList");
    const danaBox = document.getElementById("modalDanaBox");
    const addrBox = document.getElementById("modalAddressBox");
    const channelSelect = document.getElementById("transferChannel");
    const confirmForm = document.getElementById("confirmTransferForm");
    if (!modal || !openBtn) return;

    if (bankList && Array.isArray(cfg.banks)) {
      bankList.innerHTML = cfg.banks
        .map(
          (b) => `
        <div class="acc-box">
          <div>
            <div class="acc-bank">${escapeHtml(b.bankName)}</div>
            <p class="acc-num">${escapeHtml(b.accountNumber)}</p>
            <p class="acc-holder">a.n. ${escapeHtml(b.accountHolder)}</p>
          </div>
          <button type="button" class="btn btn-outline btn-sm copy-btn" data-copy="${escapeHtml(b.accountNumber)}" data-label="No. ${escapeHtml(b.bankName)}">Salin</button>
        </div>`
        )
        .join("");
    }

    if (danaBox && cfg.dana) {
      danaBox.innerHTML = `
      <div class="acc-box">
        <div>
          <div class="acc-bank">${escapeHtml(cfg.dana.provider)}</div>
          <p class="acc-num">${escapeHtml(cfg.dana.phoneNumber)}</p>
          <p class="acc-holder">a.n. ${escapeHtml(cfg.dana.accountHolder)}</p>
        </div>
        <button type="button" class="btn btn-gold btn-sm copy-btn" data-copy="${escapeHtml(cfg.dana.phoneNumber)}" data-label="Nomor DANA">Salin</button>
      </div>`;
    }

    if (addrBox && cfg.giftAddress) {
      addrBox.innerHTML = `<strong>Kirim Kado:</strong> ${escapeHtml(cfg.giftAddress.recipient)} — ${escapeHtml(cfg.giftAddress.address)}`;
    }

    if (channelSelect) {
      const opts = [
        ...(cfg.banks || []).map((b) => `${b.bankName} — ${b.accountHolder}`),
        cfg.dana ? `DANA — ${cfg.dana.accountHolder}` : null
      ].filter(Boolean);
      channelSelect.innerHTML = opts
        .map((o) => `<option value="${escapeHtml(o)}">${escapeHtml(o)}</option>`)
        .join("");
    }

    const closeModal = () => {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      document.body.classList.remove("modal-open");
    };

    openBtn.addEventListener("click", () => {
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.classList.add("modal-open");
    });

    closeBtn?.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });

    confirmForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("donorName").value.trim();
      const ch = channelSelect ? channelSelect.value : "Amplop Digital";
      const msg = `Halo ${cfg.couple.groom.shortName} & ${cfg.couple.bride.shortName}, saya *${name}* telah mengirimkan tanda kasih melalui *${ch}*. Semoga menjadi berkah!`;
      window.open(
        `https://wa.me/${cfg.whatsappNumber}?text=${encodeURIComponent(msg)}`,
        "_blank",
        "noopener,noreferrer"
      );
    });
  }

  function initCopy() {
    document.addEventListener("click", (e) => {
      const btn = e.target.closest(".copy-btn");
      if (!btn || typeof copyText !== "function") return;
      copyText(btn.dataset.copy, `${btn.dataset.label || "Teks"} berhasil disalin!`);
    });
  }

  function getStoredWishes() {
    try {
      const raw = localStorage.getItem(WISHES_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // Abaikan jika localStorage diblokir
    }
    return [
      {
        name: "Rizky & Dinda",
        attendance: "Hadir",
        message: "Selamat menempuh hidup baru! Semoga menjadi keluarga yang sakinah, mawaddah, warahmah."
      },
      {
        name: "Keluarga Besar Bpk. Hartono",
        attendance: "Hadir",
        message: `Turut berbahagia atas pernikahan ${cfg.couple.groom.shortName} & ${cfg.couple.bride.shortName}. Doa terbaik selalu menyertai.`
      }
    ];
  }

  function saveWishes(wishes) {
    try {
      localStorage.setItem(WISHES_STORAGE_KEY, JSON.stringify(wishes));
    } catch {
      // Abaikan jika localStorage diblokir
    }
  }

  function renderWishes(wishes) {
    const list = document.getElementById("wishesList");
    if (!list) return;
    list.innerHTML = wishes
      .map((w) => {
        const initial = (w.name || "T").trim().charAt(0).toUpperCase();
        return `
      <article class="wish-card">
        <div class="wish-header">
          <div class="wish-author">
            <span class="wish-avatar" aria-hidden="true">${escapeHtml(initial)}</span>
            <span class="wish-name">${escapeHtml(w.name)}</span>
          </div>
          <span class="wish-badge">${escapeHtml(w.attendance)}</span>
        </div>
        <p class="wish-text">${escapeHtml(w.message)}</p>
      </article>
    `;
      })
      .join("");
  }

  function initRsvpForm() {
    const form = document.getElementById("rsvpForm");
    const waBtn = document.getElementById("whatsappRsvpBtn");
    let wishes = getStoredWishes();
    renderWishes(wishes);

    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("senderName").value.trim();
        const attendance = document.getElementById("attendance").value;
        const message = document.getElementById("wishMessage").value.trim();

        if (!name || !message) return;

        wishes = [{ name, attendance, message }, ...wishes];
        saveWishes(wishes);
        renderWishes(wishes);
        form.reset();
        burstGoldConfetti();
        showToast("Terima kasih, ucapan & konfirmasi Anda telah tersimpan.");
      });
    }

    // Event untuk 2 tombol konfirmasi RSVP (WA Fery & WA Dila)
    form?.querySelectorAll(".rsvp-wa-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const name = document.getElementById("senderName").value.trim() || "Tamu Undangan";
        const attendance = document.getElementById("attendance").value;
        const guestCount = document.getElementById("guestCount").value;
        const message = document.getElementById("wishMessage").value.trim();
        const targetNumber = btn.dataset.target;
        const targetName = btn.dataset.name;

        const isAttending = attendance === "Hadir";
        const guestInfo = isAttending ? `\nJumlah Tamu: *${guestCount}*` : "";

        const lines = [
          `Assalamu'alaikum Wr. Wb.`,
          ``,
          `Halo ${targetName},`,
          `Saya *${name}* ingin mengonfirmasi kehadiran pada acara pernikahan *Fery & Dila* (Senin, 11 Januari 2027).`,
          ``,
          `Status Kehadiran: *${attendance}*${guestInfo}`,
          message ? `\nUcapan & Doa:\n"${message}"` : "",
          ``,
          `Semoga acara pernikahan Fery & Dila berjalan lancar dan menjadi keluarga yang sakinah, mawaddah, warahmah. Terima kasih.`
        ].filter((line) => line !== null);

        const waUrl = `https://wa.me/${targetNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
        window.open(waUrl, "_blank", "noopener,noreferrer");
      });
    });
  }

  initDocumentMeta();
  const audioController = createAudioController();
  initCover(audioController);
  initHeroParallax();
  initCountdown();
  initQuoteAndCouple();
  renderLoveStory();
  renderEvents();
  renderGallery();
  initGiftModal();
  initCopy();
  initRsvpForm();
  initGoldDust();
  initInteractiveGlow();
  initScrollReveal();
  initScrollProgress();
  initPageTransitions();
})();