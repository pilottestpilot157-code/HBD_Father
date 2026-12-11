(() => {
  const targetDate = new Date(2026, 11, 27, 0, 0, 0);
  const units = {
    days: document.getElementById("days"),
    hours: document.getElementById("hours"),
    minutes: document.getElementById("minutes"),
    seconds: document.getElementById("seconds"),
  };
  const message = document.getElementById("countdown-message");

  function updateCountdown() {
    const remaining = targetDate.getTime() - Date.now();

    if (remaining <= 0) {
      Object.values(units).forEach((unit) => { unit.textContent = "00"; });
      message.textContent = "สุขสันต์วันเกิดคุณพ่อ!";
      return;
    }

    const seconds = Math.floor(remaining / 1000);
    units.days.textContent = String(Math.floor(seconds / 86400)).padStart(2, "0");
    units.hours.textContent = String(Math.floor((seconds % 86400) / 3600)).padStart(2, "0");
    units.minutes.textContent = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
    units.seconds.textContent = String(seconds % 60).padStart(2, "0");
  }

  updateCountdown();
  window.setInterval(updateCountdown, 1000);
})();