(() => {
  const targetDate = new Date(2026, 11, 27, 0, 0, 0);
  const progressStartDate = new Date(targetDate.getFullYear() - 1, targetDate.getMonth(), targetDate.getDate());
  const units = {
    days: document.getElementById("days"),
    hours: document.getElementById("hours"),
    minutes: document.getElementById("minutes"),
    seconds: document.getElementById("seconds"),
  };
  const message = document.getElementById("countdown-message");
  const progressBar = document.getElementById("countdown-progress");
  const progressFill = document.getElementById("countdown-progress-fill");
  const progressValue = document.getElementById("countdown-progress-value");

  function updateCountdownProgress(now) {
    const duration = targetDate.getTime() - progressStartDate.getTime();
    const remaining = targetDate.getTime() - now;
    const progress = Math.min(1, Math.max(0, 1 - remaining / duration)) * 100;
    progressFill.style.width = `${progress}%`;
    progressBar.style.setProperty("--progress", `${progress}%`);
    progressBar.setAttribute("aria-valuenow", progress.toFixed(4));
    progressBar.setAttribute("aria-valuetext", `${progress.toFixed(1)}% ของเวลานับถอยหลังสู่อายุ 58 ปี`);
    progressValue.textContent = `นับถอยหลังแล้ว ${progress.toFixed(1)}%`;
  }

  function updateUnit(unit, value) {
    if (unit.textContent === value) return;

    unit.textContent = value;
    unit.classList.remove("is-ticking");
    window.requestAnimationFrame(() => unit.classList.add("is-ticking"));
  }

  Object.values(units).forEach((unit) => {
    unit.addEventListener("animationend", () => unit.classList.remove("is-ticking"));
  });

  function updateCountdown() {
    const now = Date.now();
    const remaining = targetDate.getTime() - now;
    updateCountdownProgress(now);

    if (remaining <= 0) {
      Object.values(units).forEach((unit) => updateUnit(unit, "00"));
      message.textContent = "สุขสันต์วันเกิดคุณพ่อ!";
      return;
    }

    const seconds = Math.floor(remaining / 1000);
    updateUnit(units.days, String(Math.floor(seconds / 86400)).padStart(2, "0"));
    updateUnit(units.hours, String(Math.floor((seconds % 86400) / 3600)).padStart(2, "0"));
    updateUnit(units.minutes, String(Math.floor((seconds % 3600) / 60)).padStart(2, "0"));
    updateUnit(units.seconds, String(seconds % 60).padStart(2, "0"));
  }

  updateCountdown();
  window.setInterval(updateCountdown, 1000);
})();