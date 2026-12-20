(() => {
  const form = document.getElementById("family-chat-form");
  const input = document.getElementById("family-chat-input");
  const log = document.getElementById("family-chat-log");
  const sendButton = form?.querySelector("button[type='submit']");

  if (!(form instanceof HTMLFormElement) || !(input instanceof HTMLInputElement) ||
      !(log instanceof HTMLElement) || !(sendButton instanceof HTMLButtonElement)) {
    throw new Error("องค์ประกอบแชตวันเกิดไม่ครบ");
  }

  const topics = [
    {
      keywords: ["ขอบคุณ", "ขอบใจ", "รัก", "ซึ้ง"],
      replies: [
        { sender: "ก๋ง", text: "ไม่ต้องขอบใจหรอกลูก ก๋งดีใจที่ได้เห็นลูกมีความสุขและมีครอบครัวอบอุ่น" },
        { sender: "ย่าถนอม", text: "รักลูกเสมอนะ ดูแลตัวเองดี ๆ แล้วส่งยิ้มให้กันบ่อย ๆ นะลูก" },
      ],
    },
    {
      keywords: ["สุขภาพ", "แข็งแรง", "เหนื่อย", "พักผ่อน"],
      replies: [
        { sender: "ย่าถนอม", text: "อย่าลืมหาเวลาพักผ่อนและดูแลตัวเองนะลูก สุขภาพแข็งแรงจะได้มีความสุขกับคนที่รักไปนาน ๆ" },
        { sender: "ก๋ง", text: "ค่อย ๆ ดูแลตัวเองนะลูก พักให้พอ กินข้าวให้อิ่ม แล้วทำสิ่งที่ทำให้ใจสบาย" },
      ],
    },
    {
      keywords: ["พี่น้อง", "พี่", "น้อง", "ครอบครัว", "ลูกหลาน"],
      replies: [
        { sender: "ก๋ง", text: "พี่น้องทั้ง ๖ คนมีความผูกพันกัน เป็นกำลังใจและดูแลกันไว้นะลูก" },
        { sender: "ย่าถนอม", text: "มีครอบครัวคอยรักและเป็นกำลังใจให้กัน เป็นของขวัญที่อบอุ่นมากเลยนะลูก" },
      ],
    },
    {
      keywords: ["คิดถึง", "ความทรงจำ", "เรื่องเก่า"],
      replies: [
        { sender: "ย่าถนอม", text: "ถ้ามีเรื่องราวที่อยากเล่า ก็เล่าให้ฟังได้นะลูก ความทรงจำดี ๆ เก็บไว้ในใจก็อบอุ่นเสมอ" },
        { sender: "ก๋ง", text: "เรื่องดี ๆ ที่เราเคยมีร่วมกันยังเป็นความทรงจำที่มีค่านะลูก อยากเล่าเรื่องไหนให้ฟังล่ะ" },
      ],
    },
    {
      keywords: ["วันเกิด", "อายุ", "58", "๕๘"],
      replies: [
        { sender: "ก๋ง", text: "๕๘ ปีแล้วนะลูก ขอให้ปีใหม่นี้ของชีวิตเต็มไปด้วยเรื่องดี ๆ และเสียงหัวเราะ" },
        { sender: "ย่าถนอม", text: "สุขสันต์วันเกิดอีกครั้งนะลูก ขอให้ปีที่ ๕๘ เป็นปีที่อ่อนโยนและมีความสุขมาก ๆ" },
      ],
    },
  ];
  const generalReplies = [
    { sender: "ก๋ง", text: "ก๋งฟังอยู่นะลูก เล่าให้ฟังอีกหน่อยสิ วันนี้มีเรื่องอะไรอยู่ในใจบ้าง" },
    { sender: "ย่าถนอม", text: "ย่าถนอมดีใจที่ลูกแวะมาคุยนะ แล้ววันนี้ลูกอยากเล่าเรื่องอะไรให้ฟังอีกบ้าง" },
  ];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let replyCount = 0;

  function appendMessage(sender, text, role) {
    const message = document.createElement("article");
    message.className = `chat-message chat-message--${role}`;

    const author = document.createElement("span");
    author.className = "chat-author";
    author.textContent = sender;

    const bubble = document.createElement("p");
    bubble.className = "chat-bubble";
    bubble.textContent = text;

    message.append(author, bubble);
    log.append(message);
    log.scrollTop = log.scrollHeight;
    return message;
  }

  function getReply(text) {
    const topic = topics.find((item) => item.keywords.some((keyword) => text.includes(keyword)));
    const replies = topic ? topic.replies : generalReplies;
    const reply = replies[replyCount % replies.length];
    replyCount += 1;
    return reply;
  }

  function finishReply(typing, reply, role) {
    typing.remove();
    appendMessage(reply.sender, reply.text, role);
    input.disabled = false;
    sendButton.disabled = false;
    input.focus();
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;

    appendMessage("ลูกชายคนที่ ๒", text, "user");
    input.value = "";
    input.disabled = true;
    sendButton.disabled = true;

    const reply = getReply(text);
    const role = reply.sender === "ก๋ง" ? "grandpa" : "grandma";
    const typing = appendMessage(reply.sender, "กำลังพิมพ์…", "typing");
    typing.setAttribute("aria-hidden", "true");

    window.setTimeout(() => {
      if (reducedMotion.matches) {
        finishReply(typing, reply, role);
        return;
      }

      const bubble = typing.querySelector(".chat-bubble");
      if (!(bubble instanceof HTMLElement)) throw new Error("ไม่พบพื้นที่ข้อความตอบกลับ");

      const segments = typeof Intl.Segmenter === "function"
        ? Array.from(new Intl.Segmenter("th", { granularity: "grapheme" }).segment(reply.text), (part) => part.segment)
        : Array.from(reply.text);
      let index = 0;
      bubble.textContent = "";

      const timer = window.setInterval(() => {
        bubble.textContent += segments[index];
        index += 1;
        log.scrollTop = log.scrollHeight;

        if (index >= segments.length) {
          window.clearInterval(timer);
          finishReply(typing, reply, role);
        }
      }, 28);
    }, 400);
  });
})();
