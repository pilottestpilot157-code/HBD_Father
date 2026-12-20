(() => {
  const track = document.getElementById("birthday-memory-track");
  const imageGroup = document.getElementById("birthday-memory-group");
  const status = document.getElementById("birthday-memory-status");

  if (!track || !imageGroup || !status) return;

  fetch("album.html")
    .then((response) => {
      if (!response.ok) throw new Error(`โหลดอัลบั้มไม่สำเร็จ (${response.status})`);
      return response.text();
    })
    .then((html) => {
      const albumDocument = new DOMParser().parseFromString(html, "text/html");
      const albumCards = [...albumDocument.querySelectorAll("#gallery a")]
        .filter((card) => card.querySelector("img"));

      if (albumCards.length === 0) {
        throw new Error("ไม่พบรูปภาพในอัลบั้ม");
      }

      const cards = albumCards.map((albumCard) => {
        const card = albumCard.cloneNode(true);
        const image = card.querySelector("img");
        card.className = `birthday-memory-card${albumCard.classList.contains("media-card--portrait") ? " media-card--portrait" : ""}`;
        image.className = "birthday-memory-image";
        image.loading = "lazy";
        image.decoding = "async";
        return card;
      });

      imageGroup.replaceChildren(...cards);
      const duplicateGroup = imageGroup.cloneNode(true);
      duplicateGroup.removeAttribute("id");
      duplicateGroup.setAttribute("aria-hidden", "true");
      duplicateGroup.querySelectorAll("a").forEach((link) => {
        link.tabIndex = -1;
      });
      duplicateGroup.querySelectorAll("img").forEach((image) => {
        image.alt = "";
      });
      track.append(duplicateGroup);
      track.classList.add("is-ready");
      status.textContent = `ภาพความทรงจำ ${albumCards.length} รูป`;
    })
    .catch((error) => {
      status.textContent = `แสดงรูปจากอัลบั้มไม่ได้: ${error.message}`;
    });
})();
