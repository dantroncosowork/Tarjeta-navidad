(() => {
  const cfg = window.CARD_CONFIG || {};
  const sections = cfg.sections || [];
  const musicTracks = cfg.musicTracks || [];
  const presets = Object.assign(
    {
      bgmNormalVolume: 0.24,
      bgmDuckedVolume: 0.07,
      sfxVolume: 0.8,
      openChimeVolume: 0.55
    },
    cfg.audioPresets || {}
  );

  document.title = cfg.pageTitle || document.title;
  const coverYear = document.getElementById("cover-year");
  const coverRecipients = document.getElementById("cover-recipients");
  const coverSubtitle = document.getElementById("cover-subtitle");
  if (coverYear && cfg.yearLabel) coverYear.textContent = cfg.yearLabel;
  if (coverRecipients && cfg.recipients) coverRecipients.textContent = cfg.recipients;
  if (coverSubtitle && cfg.coverSubtitle) coverSubtitle.textContent = cfg.coverSubtitle;

  // =========================================================================
  // MOTOR DE AUDIO AUTOMÁTICO
  // - Empieza con "Christmas Preparations" en "Para los tres" (volumen normal)
  // - Al terminar pasa a "Uplifting Christmas" y luego alternan en bucle
  // - Al abrir la pestaña de una persona, baja la música de fondo y activa
  //   su efecto ambiental al 80%
  // - Un único botón arriba a la derecha prende o apaga todo el sonido
  // =========================================================================
  const soundToggleBtn = document.getElementById("sound-toggle");
  const soundIconOn = document.getElementById("sound-icon-on");
  const soundIconOff = document.getElementById("sound-icon-off");
  const soundLabel = document.getElementById("sound-label");

  const bgmAudio = new Audio();
  bgmAudio.loop = false;
  let bgmTrackIdx = 0;

  const openChime = cfg.openChimeSrc ? new Audio(cfg.openChimeSrc) : null;
  if (openChime) openChime.volume = presets.openChimeVolume;

  let activeAmbient = null;
  let isAllMuted = false;
  let currentIdx = 0;

  function fadeAudio(audio, targetVol, durationMs = 450, onDone) {
    if (!audio) return;
    if (audio._fadeTimer) {
      clearInterval(audio._fadeTimer);
      audio._fadeTimer = null;
    }
    const steps = 16;
    const stepMs = Math.max(15, durationMs / steps);
    const startVol = audio.volume;
    const delta = (targetVol - startVol) / steps;
    let step = 0;
    audio._fadeTimer = setInterval(() => {
      step++;
      audio.volume = Math.max(0, Math.min(1, startVol + delta * step));
      if (step >= steps) {
        clearInterval(audio._fadeTimer);
        audio._fadeTimer = null;
        audio.volume = Math.max(0, Math.min(1, targetVol));
        if (onDone) onDone();
      }
    }, stepMs);
  }

  function getTargetBgmVolume() {
    const sec = sections[currentIdx];
    const hasPersonAmbient = Boolean(sec && sec.ambientSrc);
    return hasPersonAmbient ? presets.bgmDuckedVolume : presets.bgmNormalVolume;
  }

  function playCurrentBgmTrack() {
    if (!musicTracks.length) return;
    const track = musicTracks[bgmTrackIdx];
    if (!bgmAudio.src || !bgmAudio.src.endsWith(encodeURI(track.src))) {
      bgmAudio.src = track.src;
    }
    bgmAudio.volume = getTargetBgmVolume();
    if (!isAllMuted) {
      bgmAudio.play().catch(() => {});
    }
  }

  bgmAudio.addEventListener("ended", () => {
    if (!musicTracks.length) return;
    bgmTrackIdx = (bgmTrackIdx + 1) % musicTracks.length;
    bgmAudio.src = musicTracks[bgmTrackIdx].src;
    bgmAudio.volume = getTargetBgmVolume();
    if (!isAllMuted) {
      bgmAudio.play().catch(() => {});
    }
  });

  function updateSoundButtonUI() {
    if (!soundToggleBtn) return;
    soundToggleBtn.classList.toggle("is-muted", isAllMuted);
    soundToggleBtn.setAttribute("aria-pressed", String(!isAllMuted));
    if (soundIconOn) soundIconOn.classList.toggle("is-hidden", isAllMuted);
    if (soundIconOff) soundIconOff.classList.toggle("is-hidden", !isAllMuted);
    if (soundLabel) soundLabel.textContent = isAllMuted ? "Silenciado" : "Sonido";
  }

  if (soundToggleBtn) {
    soundToggleBtn.addEventListener("click", () => {
      isAllMuted = !isAllMuted;
      updateSoundButtonUI();

      if (isAllMuted) {
        if (bgmAudio._fadeTimer) clearInterval(bgmAudio._fadeTimer);
        bgmAudio.pause();
        if (activeAmbient) {
          if (activeAmbient._fadeTimer) clearInterval(activeAmbient._fadeTimer);
          activeAmbient.pause();
        }
        if (openChime) openChime.pause();
      } else {
        bgmAudio.volume = getTargetBgmVolume();
        bgmAudio.play().catch(() => {});
        if (activeAmbient) {
          activeAmbient.volume = presets.sfxVolume;
          activeAmbient.play().catch(() => {});
        }
      }
    });
  }

  function switchAmbient(section) {
    if (activeAmbient) {
      const prev = activeAmbient;
      fadeAudio(prev, 0, 350, () => {
        prev.pause();
        prev.currentTime = 0;
      });
    }

    if (!section.ambientSrc) {
      activeAmbient = null;
      return;
    }

    const next = new Audio(section.ambientSrc);
    next.loop = Boolean(section.loopAmbient);
    next.volume = isAllMuted ? presets.sfxVolume : 0;
    activeAmbient = next;

    if (!isAllMuted) {
      next
        .play()
        .then(() => {
          fadeAudio(next, presets.sfxVolume, 500);
        })
        .catch(() => {});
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

    if (!isAllMuted) {
      fadeAudio(bgmAudio, getTargetBgmVolume(), 550);
    }
    switchAmbient(sec);
    burstGold(window.innerWidth / 2, window.innerHeight * 0.35, 22);
  }

  // =========================================================================
  // PORTADA
  // =========================================================================
  const cover = document.getElementById("envelope-cover");
  const main = document.getElementById("card-main");

  document.getElementById("open-card-btn").addEventListener("click", () => {
    cover.classList.add("is-opened");
    if (soundToggleBtn) soundToggleBtn.classList.remove("is-hidden");
    main.classList.remove("is-hidden");
    bgmTrackIdx = 0;
    if (openChime && !isAllMuted) {
      openChime.currentTime = 0;
      openChime.play().catch(() => {});
    }
    selectSection(0);
    playCurrentBgmTrack();
    burstGold(window.innerWidth / 2, window.innerHeight / 2, 46);
  });

  document.getElementById("replay-cover-btn").addEventListener("click", () => {
    cover.classList.remove("is-opened");
    if (soundToggleBtn) soundToggleBtn.classList.add("is-hidden");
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
