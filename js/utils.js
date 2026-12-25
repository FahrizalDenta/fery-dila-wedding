/**
 * Helper bersama untuk halaman undangan & halaman amplop digital.
 */
window.WeddingUtils = (() => {
  let toastTimer = null;
  let activeBurstParticles = [];
  let activeShockwaves = [];

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2800);
  }

  async function copyText(text, successMessage) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const tempInput = document.createElement("textarea");
        tempInput.value = text;
        tempInput.style.position = "fixed";
        tempInput.style.opacity = "0";
        document.body.appendChild(tempInput);
        tempInput.focus();
        tempInput.select();
        document.execCommand("copy");
        document.body.removeChild(tempInput);
      }
      showToast(successMessage || "Berhasil disalin!");
    } catch {
      showToast("Gagal menyalin, silakan salin secara manual.");
    }
  }

  function bindCommonConfig(cfg) {
    const coupleNames = `${cfg.couple.groom.shortName} & ${cfg.couple.bride.shortName}`;
    document.querySelectorAll('[data-bind="coupleNames"]').forEach((el) => {
      el.textContent = coupleNames;
    });
    document.querySelectorAll('[data-bind="monogram"]').forEach((el) => {
      el.textContent = cfg.monogram;
    });
    document.querySelectorAll('[data-bind="weddingDate"]').forEach((el) => {
      el.textContent = cfg.weddingDateDisplay;
    });
    document.querySelectorAll('[data-bind="city"]').forEach((el) => {
      el.textContent = cfg.cityDisplay;
    });
  }

  function burstGoldConfetti(originX, originY) {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const cx = typeof originX === "number" ? originX : window.innerWidth / 2;
    const cy = typeof originY === "number" ? originY : window.innerHeight / 2;
    const colors = [
      "rgba(242, 217, 166, 0.95)",
      "rgba(201, 163, 98, 0.92)",
      "rgba(255, 245, 222, 0.9)",
      "rgba(166, 130, 73, 0.9)"
    ];
    activeShockwaves.push({
      x: cx,
      y: cy,
      r: 12,
      maxR: 165,
      alpha: 0.72
    });
    for (let i = 0; i < 42; i++) {
      const angle = (Math.PI * 2 * i) / 42 + (Math.random() - 0.5) * 0.35;
      const speed = 2.2 + Math.random() * 5.2;
      activeBurstParticles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.8,
        w: 4 + Math.random() * 4.5,
        h: 2.5 + Math.random() * 2.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.2,
        life: 1,
        decay: 0.012 + Math.random() * 0.01,
        color: colors[i % colors.length]
      });
    }
  }

  function initGoldDust() {
    const canvas = document.getElementById("goldDust");
    if (!canvas) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = null;
    const particleCount = 44;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize);

    const particles = Array.from({ length: particleCount }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: idx % 5 === 0 ? 2.4 + Math.random() * 1.8 : 0.9 + Math.random() * 2.0,
      vy: 0.16 + Math.random() * 0.34,
      vx: (Math.random() - 0.5) * 0.24,
      alpha: 0.22 + Math.random() * 0.44,
      phase: Math.random() * Math.PI * 2,
      kind: idx % 7 === 0 ? "star" : idx % 5 === 0 ? "petal" : "orb"
    }));

    function draw() {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.y -= p.vy;
        p.phase += 0.016;
        p.x += p.vx + Math.sin(p.phase) * 0.18;

        if (p.y < -14) {
          p.y = height + 14;
          p.x = Math.random() * width;
        }
        if (p.x < -14) p.x = width + 14;
        if (p.x > width + 14) p.x = -14;

        const pulseAlpha = p.alpha * (0.62 + 0.38 * Math.sin(p.phase * 1.6));

        if (p.kind === "star") {
          const s = p.r * (1.8 + 0.6 * Math.sin(p.phase * 2));
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.lineTo(s * 0.26, -s * 0.26);
          ctx.lineTo(s, 0);
          ctx.lineTo(s * 0.26, s * 0.26);
          ctx.lineTo(0, s);
          ctx.lineTo(-s * 0.26, s * 0.26);
          ctx.lineTo(-s, 0);
          ctx.lineTo(-s * 0.26, -s * 0.26);
          ctx.closePath();
          ctx.fillStyle = `rgba(255, 243, 212, ${pulseAlpha.toFixed(3)})`;
          ctx.fill();
          ctx.restore();
        } else if (p.kind === "petal") {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.phase * 0.5);
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r * 1.45, p.r * 0.72, 0, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(229, 197, 136, ${(pulseAlpha * 0.85).toFixed(3)})`;
          ctx.fill();
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(218, 180, 114, ${pulseAlpha.toFixed(3)})`;
          ctx.fill();
        }
      }

      if (activeShockwaves.length > 0) {
        activeShockwaves = activeShockwaves.filter((w) => w.alpha > 0.02);
        for (const w of activeShockwaves) {
          w.r += (w.maxR - w.r) * 0.11;
          w.alpha *= 0.92;
          ctx.beginPath();
          ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(246, 225, 180, ${w.alpha.toFixed(3)})`;
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
      }

      if (activeBurstParticles.length > 0) {
        activeBurstParticles = activeBurstParticles.filter((b) => b.life > 0.02);
        for (const b of activeBurstParticles) {
          b.x += b.vx;
          b.y += b.vy;
          b.vy += 0.11;
          b.vx *= 0.985;
          b.rot += b.vRot;
          b.life -= b.decay;

          ctx.save();
          ctx.globalAlpha = Math.max(0, b.life);
          ctx.translate(b.x, b.y);
          ctx.rotate(b.rot);
          ctx.fillStyle = b.color;
          ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h);
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(draw);
    }

    draw();

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        draw();
      }
    });
  }

  function initInteractiveGlow() {
    const halo = document.getElementById("cursorHalo");

    document.addEventListener("pointermove", (e) => {
      if (halo && e.pointerType === "mouse") {
        halo.style.left = `${e.clientX}px`;
        halo.style.top = `${e.clientY}px`;
        halo.style.opacity = "1";
      }

      const card = e.target.closest(".interactive-glow");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty("--mx", `${x}px`);
      card.style.setProperty("--my", `${y}px`);

      if (e.pointerType === "mouse") {
        const rx = ((0.5 - y / rect.height) * 5.5).toFixed(2);
        const ry = ((x / rect.width - 0.5) * 5.5).toFixed(2);
        card.style.setProperty("--rx", `${rx}deg`);
        card.style.setProperty("--ry", `${ry}deg`);
      }
    });

    document.addEventListener(
      "pointerleave",
      (e) => {
        if (e.target && e.target.classList && e.target.classList.contains("interactive-glow")) {
          e.target.style.setProperty("--rx", "0deg");
          e.target.style.setProperty("--ry", "0deg");
        }
      },
      true
    );
  }

  function initScrollReveal() {
    const elements = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    elements.forEach((el) => observer.observe(el));
  }

  function initScrollProgress() {
    const bar = document.getElementById("scrollProgress");
    if (!bar) return;
    function update() {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      const pct = scrollable > 0 ? Math.min(100, (window.scrollY / scrollable) * 100) : 0;
      bar.style.width = `${pct.toFixed(2)}%`;
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
  }

  function initPageTransitions() {
    const veil = document.getElementById("pageVeil");
    window.addEventListener("pageshow", () => {
      if (veil) veil.classList.remove("is-active");
    });

    document.addEventListener("click", (e) => {
      const link = e.target.closest("a.page-transition-link");
      if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const href = link.getAttribute("href");
      if (!href || href.startsWith("#")) return;
      e.preventDefault();
      if (veil) {
        veil.classList.add("is-active");
        setTimeout(() => {
          window.location.href = href;
        }, 320);
      } else {
        window.location.href = href;
      }
    });
  }

  return {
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
  };
})();
