(() => {
  const config = window.ALBUM_CONFIG;
  const gallery = document.getElementById("gallery");
  const status = document.getElementById("gallery-status");
  const count = document.getElementById("media-count");
  const uploadButton = document.getElementById("drive-upload-button");
  const uploadStatus = document.getElementById("upload-status");
  let tokenClient = null;
  let accessToken = null;

  function showSetupMessage(message) {
    status.textContent = message;
    gallery.setAttribute("aria-busy", "false");
  }

  function createFileLink(file) {
    const link = document.createElement("a");
    link.className = "media-card";
    link.href = file.webViewLink || `https://drive.google.com/file/d/${encodeURIComponent(file.id)}/view`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", `เปิด ${file.name} ใน Google Drive`);

    if (file.thumbnailLink) {
      const image = document.createElement("img");
      image.className = "media-preview";
      image.src = file.thumbnailLink;
      image.alt = file.name;
      image.loading = "lazy";
      link.append(image);
    } else {
      const placeholder = document.createElement("span");
      placeholder.className = "media-placeholder";
      const icon = document.createElement("span");
      icon.className = "media-placeholder-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = file.mimeType.startsWith("video/") ? "▶" : "♡";
      const name = document.createElement("span");
      name.textContent = file.name;
      placeholder.append(icon, name);
      link.append(placeholder);
    }

    if (file.mimeType.startsWith("video/") && file.thumbnailLink) {
      const playIcon = document.createElement("span");
      playIcon.className = "media-play";
      playIcon.setAttribute("aria-hidden", "true");
      playIcon.textContent = "▶";
      link.append(playIcon);
    }

    const caption = document.createElement("span");
    caption.className = "media-name";
    caption.textContent = file.name;
    link.append(caption);
    return link;
  }

  async function fetchFiles() {
    const files = [];
    let pageToken = "";

    do {
      const url = new URL("https://www.googleapis.com/drive/v3/files");
      url.searchParams.set("q", `'${config.folderId}' in parents and trashed = false`);
      url.searchParams.set("fields", "nextPageToken,files(id,name,mimeType,thumbnailLink,webViewLink)");
      url.searchParams.set("orderBy", "createdTime desc");
      url.searchParams.set("pageSize", "100");
      url.searchParams.set("key", config.apiKey);
      if (pageToken) url.searchParams.set("pageToken", pageToken);

      const response = await fetch(url);
      const result = await response.json();
      if (!response.ok) {
        if (response.status === 403) {
          throw new Error("Google ปฏิเสธคำขอ ตรวจสอบว่าเปิด Drive API, จำกัด API key ให้ใช้ Drive API และแชร์โฟลเดอร์เป็นผู้ดูได้");
        }
        throw new Error(result.error?.message || `Google Drive API ตอบกลับ ${response.status}`);
      }

      files.push(...(result.files || []));
      pageToken = result.nextPageToken || "";
    } while (pageToken);

    return files.filter((file) => file.mimeType?.startsWith("image/") || file.mimeType?.startsWith("video/"));
  }

  function loadScript(source, isReady) {
    if (isReady()) return Promise.resolve();

    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = source;
      script.async = true;
      script.onload = () => isReady() ? resolve() : reject(new Error("Google library ไม่พร้อมใช้งาน"));
      script.onerror = () => reject(new Error("โหลด Google library ไม่สำเร็จ"));
      document.head.append(script);
    });
  }

  function loadPickerLibrary() {
    return new Promise((resolve, reject) => {
      window.gapi.load("picker", {
        callback: resolve,
        onerror: () => reject(new Error("โหลด Google Picker ไม่สำเร็จ")),
        timeout: 10000,
        ontimeout: () => reject(new Error("โหลด Google Picker หมดเวลา")),
      });
    });
  }

  function handlePickerResponse(data) {
    uploadButton.disabled = false;
    if (data.action === window.google.picker.Action.CANCEL) {
      uploadStatus.textContent = "ยกเลิกการอัปโหลดแล้ว";
      return;
    }
    if (data.action !== window.google.picker.Action.PICKED) return;

    const uploadedFiles = data[window.google.picker.Response.DOCUMENTS] || [];
    uploadStatus.textContent = `อัปโหลด ${uploadedFiles.length} ไฟล์แล้ว กำลังอัปเดตอัลบั้ม…`;
    loadGallery();
  }

  function openUploadPicker() {
    const uploadView = new window.google.picker.DocsUploadView();
    uploadView.setParent(config.folderId);
    const picker = new window.google.picker.PickerBuilder()
      .setDeveloperKey(config.apiKey)
      .setAppId(config.appId)
      .setOAuthToken(accessToken)
      .setOrigin(window.location.origin)
      .setSelectableMimeTypes("image/jpeg,image/png,image/gif,image/webp,image/heic,video/mp4,video/webm,video/quicktime")
      .enableFeature(window.google.picker.Feature.MULTISELECT_ENABLED)
      .addView(uploadView)
      .setCallback(handlePickerResponse)
      .build();
    picker.setVisible(true);
    uploadStatus.textContent = "เลือกไฟล์ในหน้าต่าง Google Picker เพื่ออัปโหลด";
  }

  function handleTokenResponse(response) {
    if (response.error) {
      uploadButton.disabled = false;
      uploadStatus.textContent = `เชื่อมต่อ Google ไม่สำเร็จ: ${response.error_description || response.error}`;
      return;
    }

    accessToken = response.access_token;
    try {
      openUploadPicker();
    } catch (error) {
      uploadButton.disabled = false;
      uploadStatus.textContent = `เปิดหน้าต่างอัปโหลดไม่สำเร็จ: ${error.message}`;
    }
  }

  async function initializeUploader() {
    if (!config?.apiKey || !config.clientId || !config.appId) {
      uploadStatus.textContent = "ตั้งค่า apiKey, clientId และ appId ใน album-config.js ตามขั้นตอนใน README.md";
      return;
    }

    try {
      await Promise.all([
        loadScript("https://accounts.google.com/gsi/client", () => Boolean(window.google?.accounts?.oauth2)),
        loadScript("https://apis.google.com/js/api.js", () => Boolean(window.gapi)),
      ]);
      await loadPickerLibrary();
      tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: config.clientId,
        scope: "https://www.googleapis.com/auth/drive.file",
        callback: handleTokenResponse,
        error_callback: (error) => {
          uploadButton.disabled = false;
          uploadStatus.textContent = `เชื่อมต่อ Google ไม่สำเร็จ: ${error.message || error.type}`;
        },
      });
      uploadButton.disabled = false;
      uploadStatus.textContent = "กดปุ่มเพื่อเลือกไฟล์และอัปโหลดด้วยบัญชี Google ที่มีสิทธิ์แก้ไขโฟลเดอร์";
    } catch (error) {
      uploadStatus.textContent = `เตรียมระบบอัปโหลดไม่สำเร็จ: ${error.message}`;
    }
  }

  async function loadGallery() {
    if (!config?.folderId || !config.apiKey) {
      showSetupMessage("ตั้งค่า API key ใน album-config.js และดูขั้นตอนใน README.md เพื่อโหลดรูปจาก Google Drive");
      return;
    }

    try {
      const files = await fetchFiles();
      gallery.replaceChildren();
      count.textContent = files.length ? `${files.length} รายการ` : "";
      if (files.length === 0) {
        showSetupMessage("ยังไม่มีรูปหรือวิดีโอในโฟลเดอร์นี้");
        return;
      }

      files.forEach((file) => gallery.append(createFileLink(file)));
      status.textContent = "";
      gallery.setAttribute("aria-busy", "false");
    } catch (error) {
      showSetupMessage(`โหลดรูปจาก Google Drive ไม่สำเร็จ: ${error.message}`);
    }
  }

  loadGallery();
  initializeUploader();
  uploadButton.addEventListener("click", () => {
    if (!tokenClient) return;
    uploadButton.disabled = true;
    uploadStatus.textContent = "กำลังเชื่อมต่อบัญชี Google…";
    try {
      tokenClient.requestAccessToken({ prompt: accessToken ? "" : "consent" });
    } catch (error) {
      uploadButton.disabled = false;
      uploadStatus.textContent = `ขอสิทธิ์ Google ไม่สำเร็จ: ${error.message}`;
    }
  });
})();
