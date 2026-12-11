(() => {
  const targetDate = new Date(2026, 11, 27, 0, 0, 0);
  const countdownStart = new Date(targetDate.getFullYear() - 1, targetDate.getMonth(), targetDate.getDate()).getTime();
  const countdownDuration = targetDate.getTime() - countdownStart;
  const units = {
    days: document.getElementById("days"),
    hours: document.getElementById("hours"),
    minutes: document.getElementById("minutes"),
    seconds: document.getElementById("seconds"),
  };
  const message = document.getElementById("countdown-message");
  const progressBar = document.getElementById("countdown-progress");

  function updateProgress(now) {
    const progress = Math.min(1, Math.max(0, (now - countdownStart) / countdownDuration));
    const percent = progress * 100;
    progressBar.style.width = `${percent}%`;
    progressBar.parentElement.setAttribute("aria-valuenow", String(Math.round(percent)));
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
    updateProgress(now);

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