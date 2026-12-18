const backgroundMusic = document.getElementById("background-music");
const musicToggle = document.getElementById("background-music-toggle");

if (backgroundMusic && musicToggle) {
  const positionKey = "background-music-position";
  const musicIcon = musicToggle.querySelector("span");
  backgroundMusic.volume = 0.5;

  const updateToggle = () => {
    const isPlaying = !backgroundMusic.paused;
    musicToggle.setAttribute("aria-label", isPlaying ? "หยุดเพลง" : "เล่นเพลง");
    musicToggle.setAttribute("aria-pressed", String(isPlaying));
    musicToggle.title = isPlaying ? "หยุดเพลง" : "เล่นเพลง";
    musicIcon.textContent = isPlaying ? "Ⅱ" : "▶";
  };

  const startBackgroundMusic = () => {
    backgroundMusic.play().then(updateToggle).catch(() => {
      musicToggle.title = "แตะเพื่อเริ่มเพลง";
    });
  };

  const restorePositionAndPlay = () => {
    const savedPosition = Number(localStorage.getItem(positionKey));
    if (Number.isFinite(savedPosition) && savedPosition > 0 && savedPosition < backgroundMusic.duration) {
      backgroundMusic.currentTime = savedPosition;
    }
    startBackgroundMusic();
  };

  const savePosition = () => {
    if (Number.isFinite(backgroundMusic.currentTime)) {
      localStorage.setItem(positionKey, String(backgroundMusic.currentTime));
    }
  };

  backgroundMusic.addEventListener("timeupdate", savePosition);
  backgroundMusic.addEventListener("pause", savePosition);
  backgroundMusic.addEventListener("seeked", savePosition);
  window.addEventListener("pagehide", savePosition);
  backgroundMusic.addEventListener("play", updateToggle);
  backgroundMusic.addEventListener("pause", updateToggle);
  musicToggle.addEventListener("click", () => {
    if (backgroundMusic.paused) {
      startBackgroundMusic();
    } else {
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