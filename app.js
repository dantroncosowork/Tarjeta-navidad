(() => {
  const STORAGE_KEY = "tarjeta_navidena_custom_v1";
  const baseConfig = window.CARD_CONFIG || {};

  function loadCustomState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveCustomState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignorar si localStorage está lleno (por ejemplo, imágenes muy pesadas)
    }
  }

  let customState = loadCustomState();

  function getActivePhotos() {
    if (customState && Array.isArray(customState.photos)) {
      return customState.photos;
    }
    return baseConfig.photos || [];
  }

  function getActiveSenderName() {
    if (customState && typeof customState.senderName === "string") {
      return customState.senderName;
    }
    return baseConfig.senderName || "";
  }

  // =========================================================================
  // RENDERIZADO DE CONTENIDO
  // =========================================================================

  function renderCard() {
    document.title = baseConfig.pageTitle || document.title;

    const coverYear = document.getElementById("cover-year");
    const coverRecipients = document.getElementById("cover-recipients");
    const coverSubtitle = document.getElementById("cover-subtitle");
    if (coverYear && baseConfig.yearLabel) coverYear.textContent = baseConfig.yearLabel;
    if (coverRecipients && baseConfig.recipients) coverRecipients.textContent = baseConfig.recipients;
    if (coverSubtitle && baseConfig.coverSubtitle) coverSubtitle.textContent = baseConfig.coverSubtitle;

    const greetingEl = document.getElementById("letter-greeting");
    if (greetingEl && baseConfig.greeting) greetingEl.textContent = baseConfig.greeting;

    const introEl = document.getElementById("intro-container");
    if (introEl && Array.isArray(baseConfig.intro)) {
      introEl.innerHTML = "";
      baseConfig.intro.forEach((paragraph) => {
        const p = document.createElement("p");
        p.textContent = paragraph;
        introEl.appendChild(p);
      });
    }

    const dedicationsEl = document.getElementById("dedications-container");
    if (dedicationsEl && Array.isArray(baseConfig.dedications)) {
      dedicationsEl.innerHTML = "";
      baseConfig.dedications.forEach((item, index) => {
        const article = document.createElement("article");
        article.className = "dedication-card reveal";
        article.style.transitionDelay = `${index * 90}ms`;

        const header = document.createElement("div");
        header.className = "dedication-header";

        const h3 = document.createElement("h3");
        h3.className = "dedication-name";
        h3.textContent = item.name;

        const tag = document.createElement("span");
        tag.className = "dedication-tag";
        tag.textContent = item.tag || "";

        header.append(h3, tag);

        const p = document.createElement("p");
        p.className = "dedication-message";
        p.textContent = item.message;

        article.append(header, p);
        dedicationsEl.appendChild(article);
      });
    }

    const galleryTitle = document.getElementById("gallery-title");
    const gallerySubtitle = document.getElementById("gallery-subtitle");
    if (galleryTitle && baseConfig.galleryTitle) galleryTitle.textContent = baseConfig.galleryTitle;
    if (gallerySubtitle && baseConfig.gallerySubtitle) gallerySubtitle.textContent = baseConfig.gallerySubtitle;

    renderGallery();

    const closingText = document.getElementById("closing-text");
    const signatureClosing = document.getElementById("signature-closing");
    const signatureName = document.getElementById("signature-name");
    if (closingText && baseConfig.closing) closingText.textContent = baseConfig.closing;
    if (signatureClosing && baseConfig.signatureClosing) {
      signatureClosing.textContent = baseConfig.signatureClosing;
    }
    if (signatureName) {
      signatureName.textContent = getActiveSenderName().trim();
    }

    observeReveals();
  }

  function renderGallery() {
    const galleryEl = document.getElementById("gallery-container");
    if (!galleryEl) return;
    const photos = getActivePhotos();
    galleryEl.innerHTML = "";

    photos.forEach((photo, idx) => {
      const figure = document.createElement("figure");
      figure.className = "photo-frame reveal";
      figure.style.transitionDelay = `${(idx % 3) * 80}ms`;
      figure.tabIndex = 0;
      figure.setAttribute("role", "button");
      figure.setAttribute("aria-label", `Ampliar foto: ${photo.caption || `Recuerdo ${idx + 1}`}`);

      const wrap = document.createElement("div");
      wrap.className = "photo-image-wrap";

      const img = document.createElement("img");
      img.src = photo.src;
      img.alt = photo.caption || `Momento compartido ${idx + 1}`;
      img.loading = "lazy";
      wrap.appendChild(img);

      const capWrap = document.createElement("figcaption");
      capWrap.className = "photo-caption-wrap";

      if (photo.place) {
        const place = document.createElement("span");
        place.className = "photo-place";
        place.textContent = photo.place;
        capWrap.appendChild(place);
      }

      const cap = document.createElement("p");
      cap.className = "photo-caption";
      cap.textContent = photo.caption || "";
      capWrap.appendChild(cap);

      figure.append(wrap, capWrap);

      const openThis = () => openLightbox(idx);
      figure.addEventListener("click", openThis);
      figure.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openThis();
        }
      });

      galleryEl.appendChild(figure);
    });
  }

  // =========================================================================
  // APERTURA DEL SOBRE Y SCROLL REVEAL
  // =========================================================================

  const envelopeCover = document.getElementById("envelope-cover");
  const openCardBtn = document.getElementById("open-card-btn");
  const cardMain = document.getElementById("card-main");
  const replayCoverBtn = document.getElementById("replay-cover-btn");

  function openCard() {
    if (!envelopeCover || !cardMain) return;
    envelopeCover.classList.add("is-opened");
    cardMain.classList.remove("is-hidden");
    window.scrollTo({ top: 0, behavior: "instant" });
    setTimeout(() => {
      observeReveals();
    }, 120);
  }

  function closeCardToCover() {
    if (!envelopeCover || !cardMain) return;
    envelopeCover.classList.remove("is-opened");
    cardMain.classList.add("is-hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (openCardBtn) {
    openCardBtn.addEventListener("click", openCard);
  }
  if (replayCoverBtn) {
    replayCoverBtn.addEventListener("click", closeCardToCover);
  }

  let revealObserver = null;
  function observeReveals() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    if (revealObserver) revealObserver.disconnect();
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    items.forEach((el) => revealObserver.observe(el));
  }

  // =========================================================================
  // LIGHTBOX
  // =========================================================================

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");
  let currentPhotoIdx = 0;

  function updateLightboxContent() {
    const photos = getActivePhotos();
    if (!photos.length) return;
    const item = photos[currentPhotoIdx];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.caption || "";
    lightboxCaption.textContent = item.place
      ? `${item.place} — ${item.caption || ""}`
      : item.caption || "";
  }

  function openLightbox(index) {
    const photos = getActivePhotos();
    if (!photos.length || !lightbox) return;
    currentPhotoIdx = index;
    updateLightboxContent();
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  function stepLightbox(delta) {
    const photos = getActivePhotos();
    if (!photos.length) return;
    currentPhotoIdx = (currentPhotoIdx + delta + photos.length) % photos.length;
    updateLightboxContent();
  }

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener("click", () => stepLightbox(-1));
  if (lightboxNext) lightboxNext.addEventListener("click", () => stepLightbox(1));
  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (lightbox && !lightbox.hidden) {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
    }
  });

  // =========================================================================
  // NIEVE SUAVE EN CANVAS
  // =========================================================================

  function initSnowfall() {
    const canvas = document.getElementById("snow-canvas");
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const flakeCount = Math.min(55, Math.max(26, Math.floor(width / 28)));
    const flakes = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.2 + Math.random() * 2.6,
      speedY: 0.35 + Math.random() * 0.75,
      speedX: (Math.random() - 0.5) * 0.35,
      opacity: 0.22 + Math.random() * 0.45,
      wobble: Math.random() * Math.PI * 2
    }));

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    function tick() {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        f.wobble += 0.015;
        f.y += f.speedY;
        f.x += f.speedX + Math.sin(f.wobble) * 0.22;

        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x > width + 8) f.x = -8;
        if (f.x < -8) f.x = width + 8;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(252, 249, 242, ${f.opacity})`;
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  // =========================================================================
  // CAJA DE MÚSICA NAVIDEÑA SUAVE (WEB AUDIO API)
  // =========================================================================

  const musicToggleBtn = document.getElementById("music-toggle");
  const musicLabel = document.getElementById("music-label");
  let audioCtx = null;
  let isMusicPlaying = false;
  let musicTimer = null;

  // Melodía suave estilo caja de música ("Noche de Paz" simplificada)
  const melody = [
    [392.0, 0.5], [440.0, 0.25], [392.0, 0.25], [329.63, 0.9],
    [392.0, 0.5], [440.0, 0.25], [392.0, 0.25], [329.63, 0.9],
    [587.33, 0.55], [587.33, 0.3], [493.88, 0.95],
    [523.25, 0.55], [523.25, 0.3], [392.0, 0.95],
    [440.0, 0.5], [440.0, 0.3], [523.25, 0.45], [493.88, 0.25], [440.0, 0.25],
    [392.0, 0.5], [440.0, 0.25], [392.0, 0.25], [329.63, 1.0]
  ];

  function playChimeNote(freq, duration) {
    if (!audioCtx || !isMusicPlaying) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.055, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.45, duration * 1.15));

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + Math.max(0.5, duration * 1.2));
  }

  function startMusicLoop() {
    let step = 0;
    const playNext = () => {
      if (!isMusicPlaying) return;
      const [freq, dur] = melody[step];
      playChimeNote(freq, dur);
      step = (step + 1) % melody.length;
      const pauseMs = dur * 780 + (step === 0 ? 1100 : 0);
      musicTimer = setTimeout(playNext, pauseMs);
    };
    playNext();
  }

  function toggleMusic() {
    if (!isMusicPlaying) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!audioCtx) audioCtx = new AudioContextClass();
      if (audioCtx.state === "suspended") audioCtx.resume();
      isMusicPlaying = true;
      musicToggleBtn.classList.add("is-active");
      if (musicLabel) musicLabel.textContent = "Sonando";
      startMusicLoop();
    } else {
      isMusicPlaying = false;
      clearTimeout(musicTimer);
      musicToggleBtn.classList.remove("is-active");
      if (musicLabel) musicLabel.textContent = "Música";
    }
  }

  if (musicToggleBtn) {
    musicToggleBtn.addEventListener("click", toggleMusic);
  }

  // =========================================================================
  // PERSONALIZADOR DE FOTOS Y FIRMA
  // =========================================================================

  const editorModal = document.getElementById("photo-editor-modal");
  const editorBackdrop = document.getElementById("editor-backdrop");
  const openEditorBtn = document.getElementById("open-editor-btn");
  const editorCloseBtn = document.getElementById("editor-close-btn");
  const senderNameInput = document.getElementById("sender-name-input");
  const dropzone = document.getElementById("photo-dropzone");
  const fileInput = document.getElementById("photo-file-input");
  const browseBtn = document.getElementById("browse-photos-btn");
  const editorPhotosList = document.getElementById("editor-photos-list");
  const saveEditorBtn = document.getElementById("save-editor-btn");
  const resetPhotosBtn = document.getElementById("reset-photos-btn");
  const downloadConfigBtn = document.getElementById("download-config-btn");

  let draftPhotos = [];

  function openEditor() {
    draftPhotos = getActivePhotos().map((p) => ({ ...p }));
    if (senderNameInput) senderNameInput.value = getActiveSenderName();
    renderEditorPhotos();
    editorModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeEditor() {
    editorModal.hidden = true;
    document.body.style.overflow = "";
  }

  function renderEditorPhotos() {
    if (!editorPhotosList) return;
    editorPhotosList.innerHTML = "";
    draftPhotos.forEach((photo, idx) => {
      const row = document.createElement("div");
      row.className = "editor-photo-row";

      const img = document.createElement("img");
      img.src = photo.src;
      img.alt = photo.caption || "";

      const inputs = document.createElement("div");
      inputs.className = "editor-photo-inputs";

      const placeInput = document.createElement("input");
      placeInput.type = "text";
      placeInput.placeholder = "Lugar o fecha (ej. Torrejón)";
      placeInput.value = photo.place || "";
      placeInput.addEventListener("input", (e) => {
        draftPhotos[idx].place = e.target.value;
      });

      const captionInput = document.createElement("input");
      captionInput.type = "text";
      captionInput.placeholder = "Descripción del momento...";
      captionInput.value = photo.caption || "";
      captionInput.addEventListener("input", (e) => {
        draftPhotos[idx].caption = e.target.value;
      });

      inputs.append(placeInput, captionInput);

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "remove-photo-btn";
      removeBtn.textContent = "Quitar";
      removeBtn.addEventListener("click", () => {
        draftPhotos.splice(idx, 1);
        renderEditorPhotos();
      });

      row.append(img, inputs, removeBtn);
      editorPhotosList.appendChild(row);
    });
  }

  function handleFiles(fileList) {
    const files = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        draftPhotos.push({
          src: ev.target.result,
          fileName: file.name,
          place: "Nuestros recuerdos",
          caption: file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ")
        });
        renderEditorPhotos();
      };
      reader.readAsDataURL(file);
    });
  }

  if (openEditorBtn) openEditorBtn.addEventListener("click", openEditor);
  if (editorCloseBtn) editorCloseBtn.addEventListener("click", closeEditor);
  if (editorBackdrop) editorBackdrop.addEventListener("click", closeEditor);

  if (browseBtn && fileInput) {
    browseBtn.addEventListener("click", () => fileInput.click());
    fileInput.addEventListener("change", (e) => {
      if (e.target.files) handleFiles(e.target.files);
      fileInput.value = "";
    });
  }

  if (dropzone) {
    dropzone.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropzone.classList.add("is-dragover");
    });
    dropzone.addEventListener("dragleave", () => dropzone.classList.remove("is-dragover"));
    dropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropzone.classList.remove("is-dragover");
      if (e.dataTransfer?.files) handleFiles(e.dataTransfer.files);
    });
  }

  if (saveEditorBtn) {
    saveEditorBtn.addEventListener("click", () => {
      customState = {
        photos: draftPhotos,
        senderName: senderNameInput ? senderNameInput.value : ""
      };
      saveCustomState(customState);
      renderCard();
      closeEditor();
    });
  }

  if (resetPhotosBtn) {
    resetPhotosBtn.addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEY);
      customState = null;
      draftPhotos = (baseConfig.photos || []).map((p) => ({ ...p }));
      if (senderNameInput) senderNameInput.value = baseConfig.senderName || "";
      renderEditorPhotos();
      renderCard();
    });
  }

  if (downloadConfigBtn) {
    downloadConfigBtn.addEventListener("click", () => {
      const exportPhotos = draftPhotos.map((p, i) => ({
        src: p.fileName ? `photos/${p.fileName}` : p.src.startsWith("data:") ? `photos/foto-${i + 1}.jpg` : p.src,
        caption: p.caption || "",
        place: p.place || ""
      }));
      const exported = {
        ...baseConfig,
        senderName: senderNameInput ? senderNameInput.value.trim() : "",
        photos: exportPhotos
      };
      const fileText =
        `window.CARD_CONFIG = ${JSON.stringify(exported, null, 2)};\n`;
      const blob = new Blob([fileText], { type: "application/javascript;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "card-config.js";
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  // Inicialización
  renderCard();
  initSnowfall();
})();
