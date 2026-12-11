(() => {
  const databaseName = "dad-birthday-album";
  const storeName = "media";
  const input = document.getElementById("media-input");
  const dropZone = document.getElementById("drop-zone");
  const gallery = document.getElementById("gallery");
  const emptyState = document.getElementById("empty-state");
  const count = document.getElementById("media-count");
  const status = document.getElementById("upload-status");
  const heartsLayer = document.getElementById("floating-hearts");
  let objectUrls = [];

  function createFloatingHeart() {
    if (!heartsLayer || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const heart = document.createElement("span");
    heart.className = "floating-heart";
    heart.textContent = Math.random() > .35 ? "♡" : "♥";
    heart.style.left = `${Math.random() * 100}%`;
    heart.style.fontSize = `${12 + Math.random() * 13}px`;
    heart.style.setProperty("--heart-duration", `${7 + Math.random() * 5}s`);
    heart.style.setProperty("--heart-drift", `${-55 + Math.random() * 110}px`);
    heart.style.opacity = `${.35 + Math.random() * .35}`;
    heartsLayer.append(heart);
    heart.addEventListener("animationend", () => heart.remove(), { once: true });
  }

  function createHeartBurst() {
    if (!heartsLayer || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (let index = 0; index < 8; index += 1) {
      const heart = document.createElement("span");
      heart.className = "heart-burst";
      heart.textContent = index % 3 === 0 ? "♥" : "♡";
      heart.style.left = `${38 + Math.random() * 24}%`;
      heart.style.fontSize = `${14 + Math.random() * 12}px`;
      heart.style.setProperty("--burst-x", `${-140 + Math.random() * 280}px`);
      heart.style.setProperty("--burst-rotate", `${-35 + Math.random() * 70}deg`);
      heart.style.animationDelay = `${index * 35}ms`;
      heartsLayer.append(heart);
      heart.addEventListener("animationend", () => heart.remove(), { once: true });
    }
  }

  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    for (let index = 0; index < 5; index += 1) {
      setTimeout(createFloatingHeart, index * 600);
    }
    setInterval(createFloatingHeart, 1500);
  }

  function openDatabase() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(databaseName, 1);
      request.onupgradeneeded = () => {
        request.result.createObjectStore(storeName, { keyPath: "id", autoIncrement: true });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("เปิดฐานข้อมูลไม่สำเร็จ"));
    });
  }

  async function withStore(mode, action) {
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(storeName, mode);
      const request = action(transaction.objectStore(storeName));
      transaction.oncomplete = () => {
        database.close();
        resolve(request.result);
      };
      transaction.onerror = () => {
        database.close();
        reject(transaction.error || new Error("บันทึกข้อมูลไม่สำเร็จ"));
      };
      transaction.onabort = () => {
        database.close();
        reject(transaction.error || new Error("ยกเลิกการบันทึกข้อมูล"));
      };
    });
  }

  async function getAllMedia() {
    return withStore("readonly", (store) => store.getAll());
  }

  function formatDate(timestamp) {
    return new Intl.DateTimeFormat("th-TH", { dateStyle: "medium" }).format(timestamp);
  }

  function renderMedia(items) {
    objectUrls.forEach((url) => URL.revokeObjectURL(url));
    objectUrls = [];
    gallery.querySelectorAll(".media-card").forEach((card) => card.remove());
    emptyState.hidden = items.length > 0;
    count.textContent = items.length ? `${items.length} รายการ` : "";

    items.forEach((item) => {
      const card = document.createElement("article");
      card.className = "media-card";
      const url = URL.createObjectURL(item.file);
      objectUrls.push(url);

      const media = item.type.startsWith("video/")
        ? document.createElement("video")
        : document.createElement("img");
      media.className = "media-preview";
      media.src = url;
      if (media instanceof HTMLVideoElement) {
        media.controls = true;
        media.preload = "metadata";
        media.playsInline = true;
        media.setAttribute("aria-label", item.name);
      } else {
        media.alt = item.name;
        media.loading = "lazy";
      }

      const details = document.createElement("div");
      details.className = "media-details";
      const fileName = document.createElement("span");
      fileName.className = "media-name";
      fileName.textContent = item.name;
      const date = document.createElement("span");
      date.className = "media-date";
      date.textContent = formatDate(item.addedAt);
      details.append(fileName, date);

      const removeButton = document.createElement("button");
      removeButton.className = "delete-button";
      removeButton.type = "button";
      removeButton.textContent = "ลบ";
      removeButton.setAttribute("aria-label", `ลบ ${item.name}`);
      removeButton.addEventListener("click", async () => {
        removeButton.disabled = true;
        try {
          await withStore("readwrite", (store) => store.delete(item.id));
        } catch (error) {
          removeButton.disabled = false;
          status.textContent = `ลบไฟล์ไม่สำเร็จ: ${error.message}`;
          return;
        }
        try {
          await refreshGallery();
          status.textContent = `ลบ “${item.name}” แล้ว`;
          createHeartBurst();
        } catch (error) {
          status.textContent = `ลบ “${item.name}” แล้ว แต่โหลดอัลบั้มไม่สำเร็จ: ${error.message}`;
        }
      });

      card.append(media, details, removeButton);
      gallery.append(card);
    });
  }

  async function refreshGallery() {
    const items = await getAllMedia();
    items.sort((first, second) => second.addedAt - first.addedAt);
    renderMedia(items);
  }

  async function saveFiles(files) {
    const acceptedFiles = Array.from(files).filter((file) =>
      file.type.startsWith("image/") || file.type.startsWith("video/")
    );
    if (acceptedFiles.length === 0) {
      status.textContent = "ไม่พบไฟล์รูปภาพหรือวิดีโอที่รองรับ";
      return;
    }

    status.textContent = `กำลังเพิ่ม ${acceptedFiles.length} ไฟล์…`;
    let saved = 0;
    try {
      for (const file of acceptedFiles) {
        await withStore("readwrite", (store) => store.add({
          name: file.name,
          type: file.type,
          file,
          addedAt: Date.now(),
        }));
        saved += 1;
      }
      await refreshGallery();
      status.textContent = `เพิ่ม ${saved} ไฟล์เรียบร้อยแล้ว`;
      createHeartBurst();
    } catch (error) {
      let refreshError = "";
      try {
        await refreshGallery();
      } catch (loadError) {
        refreshError = ` และโหลดอัลบั้มไม่สำเร็จ: ${loadError.message}`;
      }
      status.textContent = `เพิ่มไฟล์ไม่สำเร็จ (${saved}/${acceptedFiles.length} ไฟล์): ${error.message}${refreshError}`;
    }
  }

  input.addEventListener("change", async () => {
    await saveFiles(input.files);
    input.value = "";
  });

  ["dragenter", "dragover"].forEach((eventName) => {
    dropZone.addEventListener(eventName, (event) => {
      event.preventDefault();
      dropZone.classList.add("is-dragging");
    });
  });
  ["dragleave", "drop"].forEach((eventName) => {
    dropZone.addEventListener(eventName, (event) => {
      event.preventDefault();
      dropZone.classList.remove("is-dragging");
    });
  });
  dropZone.addEventListener("drop", async (event) => {
    await saveFiles(event.dataTransfer.files);
  });

  refreshGallery().catch((error) => {
    status.textContent = `โหลดอัลบั้มไม่สำเร็จ: ${error.message}`;
  });
})();