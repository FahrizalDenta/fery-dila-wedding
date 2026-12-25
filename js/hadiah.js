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
    initPageTransitions
  } = window.WeddingUtils;

  const AUDIO_PLAYING_KEY = "wedding_audio_playing";
  const AUDIO_TIME_KEY = "wedding_audio_time";

  function initPageMeta() {
    document.title = `Amplop Digital — ${cfg.couple.groom.shortName} & ${cfg.couple.bride.shortName}`;
    bindCommonConfig(cfg);
  }

  function initSyncedAudio() {
    const bgAudio = document.getElementById("bgMusic");
    const toggleBtn = document.getElementById("audioToggle");
    const statusEl = document.getElementById("audioStatusLabel");
    const titleEl = document.getElementById("audioTitleLabel");
    if (!bgAudio) return;

    if (titleEl && cfg.audioTitle) titleEl.textContent = cfg.audioTitle;
    if (cfg.audioSrc) bgAudio.src = cfg.audioSrc;
    bgAudio.volume = 0.55;

    function setUiState(playing, text) {
      try {
        sessionStorage.setItem(AUDIO_PLAYING_KEY, String(playing));
      } catch {
        // Abaikan
      }
      if (toggleBtn) {
        toggleBtn.classList.toggle("is-playing", playing);
        toggleBtn.setAttribute("aria-pressed", String(playing));
      }
      if (statusEl) statusEl.textContent = text;
    }

    function saveTime() {
      try {
        sessionStorage.setItem(AUDIO_PLAYING_KEY, String(!bgAudio.paused));
        if (!Number.isNaN(bgAudio.currentTime)) {
          sessionStorage.setItem(AUDIO_TIME_KEY, String(bgAudio.currentTime));
        }
      } catch {
        // Abaikan
      }
    }

    const savedTime = parseFloat(sessionStorage.getItem(AUDIO_TIME_KEY) || "0");
    const shouldPlay = sessionStorage.getItem(AUDIO_PLAYING_KEY) === "true";

    if (!Number.isNaN(savedTime) && savedTime > 0) {
      bgAudio.addEventListener(
        "loadedmetadata",
        () => {
          if (savedTime < bgAudio.duration) {
            bgAudio.currentTime = savedTime;
          }
        },
        { once: true }
      );
    }

    if (shouldPlay) {
      bgAudio.play()
        .then(() => setUiState(true, "Sedang Diputar"))
        .catch(() => setUiState(false, "Ketuk untuk melanjutkan"));
    } else {
      setUiState(false, "Ketuk untuk memutar");
    }

    bgAudio.addEventListener("timeupdate", () => {
      if (!bgAudio.paused) saveTime();
    });
    window.addEventListener("beforeunload", saveTime);
    document.addEventListener("click", (e) => {
      if (e.target.closest("a.page-transition-link")) saveTime();
    });

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        if (bgAudio.paused) {
          bgAudio.play()
            .then(() => setUiState(true, "Sedang Diputar"))
            .catch(() => {});
        } else {
          bgAudio.pause();
          setUiState(false, "Dijeda • Ketuk untuk memutar");
        }
      });
    }
  }

  function renderGiftAccounts() {
    const container = document.getElementById("bankList");
    if (!container) return;

    const bankCards = (cfg.banks || []).map(
      (bank, idx) => `
      <article class="account-card bank-metallic interactive-glow reveal-child" style="--stagger: ${idx * 120}ms">
        <div class="account-top">
          <div class="card-chip-row">
            <span class="card-chip" aria-hidden="true"></span>
            <span class="bank-badge">${escapeHtml(bank.bankCode)}</span>
          </div>
          <span class="account-provider">${escapeHtml(bank.bankName)}</span>
        </div>
        <div>
          <p class="account-number">${escapeHtml(bank.accountNumber)}</p>
          <p class="account-holder">a.n. ${escapeHtml(bank.accountHolder)}</p>
        </div>
        <div>
          <button
            type="button"
            class="btn btn-outline btn-sm full-width copy-btn"
            data-copy="${escapeHtml(bank.accountNumber)}"
            data-label="No. Rekening ${escapeHtml(bank.bankName)}"
          >
            Salin No. Rekening
          </button>
        </div>
      </article>`
    );

    const danaCard = cfg.dana
      ? `
      <article class="account-card bank-metallic interactive-glow reveal-child" style="--stagger: ${(cfg.banks || []).length * 120}ms">
        <div class="account-top">
          <div class="card-chip-row">
            <span class="card-chip" aria-hidden="true"></span>
            <span class="bank-badge dana">${escapeHtml(cfg.dana.provider)}</span>
          </div>
          <span class="account-provider">E-Wallet / DANA</span>
        </div>
        <div>
          <p class="account-number">${escapeHtml(cfg.dana.phoneNumber)}</p>
          <p class="account-holder">a.n. ${escapeHtml(cfg.dana.accountHolder)}</p>
        </div>
        <div>
          <button
            type="button"
            class="btn btn-outline btn-sm full-width copy-btn"
            data-copy="${escapeHtml(cfg.dana.phoneNumber)}"
            data-label="No. DANA"
          >
            Salin No. DANA
          </button>
        </div>
      </article>`
      : "";

    container.innerHTML = [...bankCards, danaCard].join("");
  }

  function renderGiftAddress() {
    const section = document.getElementById("addressSection");
    const card = document.getElementById("addressCard");
    if (!section || !card || !cfg.giftAddress) return;

    section.hidden = false;
    section.classList.add("reveal");
    card.classList.add("luxury-frame", "interactive-glow");
    card.innerHTML = `
      <p class="address-recipient">${escapeHtml(cfg.giftAddress.recipient)}</p>
      <p class="address-detail" style="margin-bottom: 6px;">${escapeHtml(cfg.giftAddress.phone)}</p>
      <p class="address-detail">${escapeHtml(cfg.giftAddress.address)}</p>
      <button
        type="button"
        class="btn btn-outline btn-sm copy-btn"
        data-copy="${escapeHtml(cfg.giftAddress.address)}"
        data-label="Alamat Pengiriman"
      >
        Salin Alamat
      </button>
    `;
  }

  function initCopyButtons() {
    document.addEventListener("click", (e) => {
      const btn = e.target.closest(".copy-btn");
      if (!btn) return;
      const value = btn.getAttribute("data-copy");
      const label = btn.getAttribute("data-label") || "Teks";
      const rect = btn.getBoundingClientRect();
      burstGoldConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2);
      copyText(value, `${label} berhasil disalin!`);
    });
  }

  function initConfirmForm() {
    const select = document.getElementById("transferChannel");
    const form = document.getElementById("confirmTransferForm");
    const donorInput = document.getElementById("donorName");
    const noteInput = document.getElementById("donorNote");

    // Elemen upload bukti transfer
    const proofInput = document.getElementById("transferProof");
    const proofFileText = document.getElementById("proofFileText");
    const proofPreview = document.getElementById("proofPreview");
    const proofPreviewImg = document.getElementById("proofPreviewImg");
    const removeProofBtn = document.getElementById("removeProofBtn");

    if (!select || !form) return;

    const options = [
      ...(cfg.banks || []).map((b) => `${b.bankName} — ${b.accountHolder}`),
      cfg.dana ? `DANA — ${cfg.dana.accountHolder}` : null
    ].filter(Boolean);

    select.innerHTML = options
      .map((opt) => `<option value="${escapeHtml(opt)}">${escapeHtml(opt)}</option>`)
      .join("");

    // Logika Preview & Hapus Bukti Transfer
    let selectedFileName = "";
    if (proofInput) {
      proofInput.addEventListener("change", () => {
        const file = proofInput.files && proofInput.files[0];
        if (!file) return;

        if (!file.type.startsWith("image/")) {
          if (typeof showToast === "function") showToast("Harap pilih file gambar (JPG/PNG).");
          proofInput.value = "";
          return;
        }

        selectedFileName = file.name;
        if (proofFileText) proofFileText.textContent = file.name;

        const reader = new FileReader();
        reader.onload = (e) => {
          if (proofPreviewImg) proofPreviewImg.src = e.target.result;
          if (proofPreview) proofPreview.hidden = false;
        };
        reader.readAsDataURL(file);
      });
    }

    if (removeProofBtn && proofInput) {
      removeProofBtn.addEventListener("click", () => {
        proofInput.value = "";
        selectedFileName = "";
        if (proofFileText) proofFileText.textContent = "Pilih foto bukti transfer (JPG / PNG)";
        if (proofPreviewImg) proofPreviewImg.src = "";
        if (proofPreview) proofPreview.hidden = true;
      });
    }

    // Event untuk 2 tombol konfirmasi (WA Fery & WA Dila)
    form.querySelectorAll(".wa-confirm-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const donorName = donorInput ? donorInput.value.trim() : "";
        if (!donorName) {
          if (typeof showToast === "function") {
            showToast("Silakan isi nama pengirim terlebih dahulu.");
          } else {
            alert("Silakan isi nama pengirim terlebih dahulu.");
          }
          donorInput?.focus();
          return;
        }

        const channel = select.value;
        const note = noteInput ? noteInput.value.trim() : "";
        const targetNumber = btn.dataset.target;
        const targetName = btn.dataset.name;

        const lines = [
          `Assalamu'alaikum Wr. Wb.`,
          ``,
          `Halo ${targetName},`,
          `Saya *${donorName}* ingin mengkonfirmasi bahwa saya telah mengirimkan tanda kasih untuk pernikahan *Fery & Dila* (Senin, 11 Januari 2027).`,
          ``,
          `Tujuan Transfer: *${channel}*`,
          selectedFileName ? `Bukti Transfer: *${selectedFileName}* (saya lampirkan setelah pesan ini)` : null,
          note ? `\nCatatan / Doa:\n"${note}"` : null,
          ``,
          `Semoga sedikit tanda kasih ini dapat menjadi berkah. Doa terbaik selalu menyertai pernikahan Fery & Dila agar menjadi keluarga yang sakinah, mawaddah, warahmah. Terima kasih.`
        ].filter((line) => line !== null);

        if (selectedFileName && typeof showToast === "function") {
          showToast("Jangan lupa lampirkan foto bukti transfer di WhatsApp ya!");
        }

        const waUrl = `https://wa.me/${targetNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
        window.open(waUrl, "_blank", "noopener,noreferrer");
      });
    });
  }

  initPageMeta();
  initSyncedAudio();
  renderGiftAccounts();
  renderGiftAddress();
  initCopyButtons();
  initConfirmForm();
  initGoldDust();
  initInteractiveGlow();
  initScrollReveal();
  initPageTransitions();
})();