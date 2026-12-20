const backgroundMusic = document.getElementById("background-music");
const musicToggle = document.getElementById("background-music-toggle");

if (backgroundMusic && musicToggle) {
  const positionKey = "background-music-position-foreversong-fast";
  const savedAtKey = "background-music-saved-at-foreversong-fast";
  const playbackKey = "background-music-playing-foreversong-fast";
  const musicIcon = musicToggle.querySelector("span");
  const musicNote = document.querySelector(".background-music-note strong");
  let shouldPlay = sessionStorage.getItem(playbackKey) !== "false";
  backgroundMusic.volume = 0.5;

  const updateToggle = () => {
    const isPlaying = !backgroundMusic.paused;
    musicToggle.setAttribute("aria-label", isPlaying ? "หยุดเพลง" : "เล่นเพลง");
    musicToggle.setAttribute("aria-pressed", String(isPlaying));
    musicToggle.title = isPlaying ? "หยุดเพลง" : "เล่นเพลง";
    musicIcon.textContent = isPlaying ? "Ⅱ" : "▶";
  };

  const startBackgroundMusic = () => {
    backgroundMusic.play().then(updateToggle).catch((error) => {
      updateToggle();
      const message = error.name === "NotAllowedError"
        ? "เบราว์เซอร์บล็อกการเล่นอัตโนมัติ แตะปุ่มเพื่อเริ่มเพลง"
        : `เล่นเพลงไม่ได้: ${error.message}`;
      if (musicNote) musicNote.textContent = message;
      musicToggle.title = "แตะเพื่อเริ่มเพลง";
    });
  };

  const restorePositionAndPlay = () => {
    const storedPosition = sessionStorage.getItem(positionKey);
    const savedPosition = Number(storedPosition);
    const duration = backgroundMusic.duration;
    if (storedPosition !== null && Number.isFinite(savedPosition) && savedPosition >= 0
      && Number.isFinite(duration) && duration > 0) {
      const savedAt = sessionStorage.getItem(savedAtKey);
      const storedAt = Number(savedAt);
      const elapsed = shouldPlay && savedAt !== null && Number.isFinite(storedAt)
        ? Math.max(0, (Date.now() - storedAt) / 1000)
        : 0;
      backgroundMusic.currentTime = (savedPosition + elapsed) % duration;
    }
    if (shouldPlay) {
      startBackgroundMusic();
    } else {
      backgroundMusic.pause();
      updateToggle();
    }
  };

  const savePosition = () => {
    if (Number.isFinite(backgroundMusic.currentTime)) {
      sessionStorage.setItem(positionKey, String(backgroundMusic.currentTime));
      sessionStorage.setItem(savedAtKey, String(Date.now()));
    }
  };

  document.addEventListener("click", (event) => {
    const link = event.target instanceof Element ? event.target.closest("a") : null;
    if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
    if (new URL(link.href, window.location.href).origin === window.location.origin) {
      savePosition();
    }
  }, true);
  backgroundMusic.addEventListener("timeupdate", savePosition);
  backgroundMusic.addEventListener("pause", savePosition);
  backgroundMusic.addEventListener("seeked", savePosition);
  window.addEventListener("pagehide", savePosition);
  window.addEventListener("beforeunload", savePosition);
  backgroundMusic.addEventListener("play", updateToggle);
  backgroundMusic.addEventListener("pause", updateToggle);
  musicToggle.addEventListener("click", () => {
    if (backgroundMusic.paused) {
      shouldPlay = true;
      sessionStorage.setItem(playbackKey, "true");
      startBackgroundMusic();
    } else {
      shouldPlay = false;
      sessionStorage.setItem(playbackKey, "false");
      backgroundMusic.pause();
    }
  });
  updateToggle();

  if (backgroundMusic.readyState >= 1) {
    restorePositionAndPlay();
  } else {
    backgroundMusic.addEventListener("loadedmetadata", restorePositionAndPlay, { once: true });
  }
}