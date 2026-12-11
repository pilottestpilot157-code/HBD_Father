(() => {
  const targetDate = new Date(2026, 11, 27, 0, 0, 0);
  const goalDate = new Date(2028, 11, 27, 0, 0, 0);
  const units = {
    days: document.getElementById("days"),
    hours: document.getElementById("hours"),
    minutes: document.getElementById("minutes"),
    seconds: document.getElementById("seconds"),
  };
  const message = document.getElementById("countdown-message");
  const progressBar = document.getElementById("countdown-progress");
  const progressFill = document.getElementById("countdown-progress-fill");

  function updateAgeProgress(now) {
    const duration = goalDate.getTime() - targetDate.getTime();
    const elapsed = now - targetDate.getTime();
    const progress = 50 + Math.min(1, Math.max(0, elapsed / duration)) * 50;
    progressFill.style.width = `${progress}%`;
    progressBar.style.setProperty("--progress", `${progress}%`);
    progressBar.setAttribute("aria-valuenow", progress.toFixed(4));
    progressBar.setAttribute("aria-valuetext", `${progress.toFixed(2)}% จากอายุ 58 ถึง 60 ปี`);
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
    updateAgeProgress(now);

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