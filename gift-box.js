(() => {
  const giftBox = document.getElementById("gift-box");
  const giftSong = document.getElementById("gift-song");
  const giftMessage = document.getElementById("gift-message");
  const giftLabel = giftBox?.querySelector(".gift-box-label");

  if (!giftBox || !giftSong || !giftMessage || !giftLabel) return;

  let isOpen = false;

  const updateGiftBox = () => {
    const isPlaying = !giftSong.paused;
    giftBox.classList.toggle("is-open", isOpen);
    giftBox.setAttribute("aria-expanded", String(isOpen));
    giftBox.setAttribute("aria-label", !isOpen
      ? "เปิดกล่องของขวัญและเล่นเพลง"
      : isPlaying ? "หยุดเพลง" : "เล่นเพลงอีกครั้ง");
    giftLabel.textContent = !isOpen
      ? "เปิดของขวัญ"
      : isPlaying ? "หยุดเพลง" : "เล่นเพลงอีกครั้ง";
  };

  const playGiftSong = () => {
    if (giftSong.ended) giftSong.currentTime = 0;
    giftSong.play().then(() => {
      giftMessage.textContent = "เพลงนี้มอบให้คุณพ่อด้วยรัก ♡";
      updateGiftBox();
    }).catch((error) => {
      giftMessage.textContent = error.name === "NotAllowedError"
        ? "เบราว์เซอร์ไม่อนุญาตให้เล่นเพลง กรุณากดกล่องอีกครั้ง"
        : `เล่นเพลงไม่ได้: ${error.message}`;
      updateGiftBox();
    });
  };

  giftBox.addEventListener("click", () => {
    isOpen = true;
    if (giftSong.paused) {
      playGiftSong();
    } else {
      giftSong.pause();
    }
    updateGiftBox();
  });

  giftSong.addEventListener("play", updateGiftBox);
  giftSong.addEventListener("pause", () => {
    updateGiftBox();
    if (isOpen && !giftSong.ended) giftMessage.textContent = "หยุดเพลงชั่วคราว";
  });
  giftSong.addEventListener("ended", () => {
    giftMessage.textContent = "เพลงจบแล้ว กดกล่องเพื่อฟังอีกครั้ง";
    updateGiftBox();
  });
})();
