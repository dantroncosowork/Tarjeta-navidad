(() => {
  const cfg = window.CARD_CONFIG || {};
  const sections = cfg.sections || [];
  const musicTracks = cfg.musicTracks || [];

  document.title = cfg.pageTitle || document.title;
  const coverYear = document.getElementById("cover-year");
  const coverRecipients = document.getElementById("cover-recipients");
  const coverSubtitle = document.getElementById("cover-subtitle");
  if (coverYear && cfg.yearLabel) coverYear.textContent = cfg.yearLabel;
  if (coverRecipients && cfg.recipients) coverRecipients.textContent = cfg.recipients;
  if (coverSubtitle && cfg.coverSubtitle) coverSubtitle.textContent = cfg.coverSubtitle;

  // =========================================================================
  // MOTOR DE AUDIO (MÚSICA NAVIDEÑA + EFECTO EN BUCLE POR PERSONA)
  // =========================================================================
  const bgmSelect = document.getElementById("bgm-select");
  const bgmToggle = document.getElementById("bgm-toggle");
  const bgmIcon = document.getElementById("bgm-icon");
  const bgmStatus = document.getElementById("bgm-status");
  const bgmVolume = document.getElementById("bgm-volume");

  const sfxVolume = document.getElementById("sfx-volume");
  const sfxToggle = document.getElementById("sfx-toggle");
  const ambientEq = document.getElementById("ambient-eq");
  const ambientName = document.getElementById("ambient-name");

  musicTracks.forEach((track) => {
    const opt = document.createElement("option");
    opt.value = track.src;
    opt.textContent = `♪ ${track.label}`;
    bgmSelect.appendChild(opt);
  });

  const bgmAudio = new Audio();
  bgmAudio.loop = true;
  bgmAudio.volume = Number(bgmVolume.value);

  const openChime = cfg.openChimeSrc ? new Audio(cfg.openChimeSrc) : null;
  if (openChime) openChime.volume = 0.45;

  let activeAmbient = null;
  let isBgmPlaying = false;
  let isSfxMuted = false;
  let currentIdx = 0;

  function fadeAudio(audio, targetVol, durationMs = 450, onDone) {
    const steps = 15;
    const stepMs = durationMs / steps;
    const startVol = audio.volume;
    const delta = (targetVol - startVol) / steps;
    let step = 0;
    const timer = setInterval(() => {
      step++;
      audio.volume = Math.max(0, Math.min(1, startVol + delta * step));
      if (step >= steps) {
        clearInterval(timer);
        if (onDone) onDone();
      }
    }, stepMs);
  }

  function startBgm() {
    if (!bgmAudio.src && bgmSelect.value) {
      bgmAudio.src = bgmSelect.value;
    }
    bgmAudio.volume = Number(bgmVolume.value);
    bgmAudio
      .play()
      .then(() => {
        isBgmPlaying = true;
        bgmIcon.textContent = "⏸";
        bgmStatus.textContent = "Música activa";
      })
      .catch(() => {});
  }

  bgmToggle.addEventListener("click", () => {
    if (isBgmPlaying) {
      bgmAudio.pause();
      isBgmPlaying = false;
      bgmIcon.textContent = "▶";
      bgmStatus.textContent = "Música en pausa";
    } else {
      startBgm();
    }
  });

  bgmSelect.addEventListener("change", () => {
    bgmAudio.src = bgmSelect.value;
    if (isBgmPlaying) bgmAudio.play().catch(() => {});
  });

  bgmVolume.addEventListener("input", () => {
    bgmAudio.volume = Number(bgmVolume.value);
  });

  sfxVolume.addEventListener("input", () => {
    if (activeAmbient && !isSfxMuted) {
      activeAmbient.volume = Number(sfxVolume.value);
    }
  });

  sfxToggle.addEventListener("click", () => {
    isSfxMuted = !isSfxMuted;
    sfxToggle.textContent = isSfxMuted ? "Activar efecto" : "Silenciar efecto";
    if (activeAmbient) {
      if (isSfxMuted) {
        activeAmbient.pause();
        ambientEq.classList.remove("eq-playing");
      } else {
        activeAmbient.volume = Number(sfxVolume.value);
        activeAmbient.play().catch(() => {});
        ambientEq.classList.add("eq-playing");
      }
    }
  });

  function switchAmbient(section) {
    ambientName.textContent = section.ambientLabel || "";

    if (activeAmbient) {
      const prev = activeAmbient;
      fadeAudio(prev, 0, 350, () => {
        prev.pause();
        prev.currentTime = 0;
      });
    }

    if (!section.ambientSrc) {
      activeAmbient = null;
      ambientEq.classList.remove("eq-playing");
      return;
    }

    const next = new Audio(section.ambientSrc);
    next.loop = Boolean(section.loopAmbient);
    next.volume = 0;
    activeAmbient = next;

    if (!isSfxMuted) {
      next
        .play()
        .then(() => {
          fadeAudio(next, Number(sfxVolume.value), 500);
          ambientEq.classList.add("eq-playing");
        })
        .catch(() => {
          ambientEq.classList.remove("eq-playing");
        });
    } else {
      ambientEq.classList.remove("eq-playing");
    }
  }

  // =========================================================================
  // PESTAÑAS Y CARTA
  // =========================================================================
  const tabsEl = document.getElementById("person-tabs");

  function renderTabs() {
    tabsEl.innerHTML = "";
    sections.forEach((sec, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `person-tab-btn${idx === currentIdx ? " is-active" : ""}`;
      btn.textContent = sec.tabLabel;
      btn.addEventListener("click", () => selectSection(idx));
      tabsEl.appendChild(btn);
    });
  }

  function selectSection(idx) {
    currentIdx = idx;
    const sec = sections[idx];
    if (!sec) return;

    renderTabs();

    const card = document.getElementById("letter-card");
    card.style.animation = "none";
    void card.offsetWidth;
    card.style.animation = "";

    document.getElementById("letter-tag").textContent = sec.tag || "";
    document.getElementById("letter-badge").textContent = sec.badge || "";
    document.getElementById("letter-title").textContent = sec.title || "";

    const bodyEl = document.getElementById("letter-body");
    bodyEl.innerHTML = "";

    if (sec.portraitSrc) {
      const fig = document.createElement("figure");
      fig.className = "wrap-figure";
      const img = document.createElement("img");
      img.src = sec.portraitSrc;
      img.alt = sec.portraitAlt || sec.title || "";
      fig.appendChild(img);
      bodyEl.appendChild(fig);
    }

    (sec.paragraphs || []).forEach((text, pIdx) => {
      const p = document.createElement("p");
      p.textContent = text;
      if (pIdx === 0) p.className = "drop-cap";
      bodyEl.appendChild(p);
    });

    if (sec.signatureClosing) {
      const sig = document.createElement("p");
      sig.className = "signature-closing";
      sig.textContent = sec.senderName
        ? `${sec.signatureClosing} ${sec.senderName}`
        : sec.signatureClosing;
      bodyEl.appendChild(sig);
    }

    switchAmbient(sec);
    burstGold(window.innerWidth / 2, window.innerHeight * 0.35, 22);
  }

  // =========================================================================
  // PORTADA
  // =========================================================================
  const cover = document.getElementById("envelope-cover");
  const bgmBar = document.getElementById("bgm-bar");
  const main = document.getElementById("card-main");

  document.getElementById("open-card-btn").addEventListener("click", () => {
    cover.classList.add("is-opened");
    bgmBar.classList.remove("is-hidden");
    main.classList.remove("is-hidden");
    if (openChime) {
      openChime.currentTime = 0;
      openChime.play().catch(() => {});
    }
    startBgm();
    selectSection(0);
    burstGold(window.innerWidth / 2, window.innerHeight / 2, 46);
  });

  document.getElementById("replay-cover-btn").addEventListener("click", () => {
    cover.classList.remove("is-opened");
    bgmBar.classList.add("is-hidden");
    main.classList.add("is-hidden");
  });

  // =========================================================================
  // CANVAS: NIEVE SUAVE + CHISPAS DORADAS
  // =========================================================================
  const canvas = document.getElementById("fx-canvas");
  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w = (canvas.width = window.innerWidth);
  let h = (canvas.height = window.innerHeight);

  window.addEventListener("resize", () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  });

  const flakes = Array.from({ length: 38 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 1.1 + Math.random() * 2.2,
    sy: 0.35 + Math.random() * 0.65,
    sx: (Math.random() - 0.5) * 0.3,
    o: 0.22 + Math.random() * 0.42
  }));

  const sparks = [];
  function burstGold(x, y, count = 24) {
    if (reduceMotion) return;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.4 + Math.random() * 3.8;
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1,
        life: 1,
        size: 1.4 + Math.random() * 2.3
      });
    }
  }

  if (!reduceMotion) {
    (function loop() {
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.sy;
        f.x += f.sx;
        if (f.y > h) {
          f.y = -5;
          f.x = Math.random() * w;
        }
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(252, 249, 242, ${f.o})`;
        ctx.fill();
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.06;
        s.life -= 0.024;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(229, 198, 135, ${s.life})`;
        ctx.fill();
      }
      requestAnimationFrame(loop);
    })();
  }
})();
