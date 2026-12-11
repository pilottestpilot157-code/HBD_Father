(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(pointer: fine)");
  if (reducedMotion.matches || !finePointer.matches) return;

  const layer = document.createElement("div");
  layer.className = "cursor-trail-layer";
  layer.setAttribute("aria-hidden", "true");
  document.body.append(layer);

  const colors = ["#fff0a8", "#ff66df", "#52f8ff", "#ffffff"];
  let lastSparkAt = -Infinity;
  let sparkCount = 0;

  window.addEventListener("pointermove", (event) => {
    if (reducedMotion.matches || event.pointerType === "touch") return;

    const now = performance.now();
    const interval = event.buttons ? 18 : 30;
    if (now - lastSparkAt < interval) return;
    lastSparkAt = now;

    const spark = document.createElement("span");
    spark.className = "cursor-trail-spark";
    spark.textContent = sparkCount % 3 === 0 ? "✦" : "✧";
    spark.style.setProperty("--pointer-x", `${event.clientX}px`);
    spark.style.setProperty("--pointer-y", `${event.clientY}px`);
    spark.style.setProperty("--trail-color", colors[sparkCount % colors.length]);
    spark.style.setProperty("--trail-size", `${event.buttons ? 28 + (sparkCount % 2) * 5 : 16 + (sparkCount % 3) * 4}px`);
    spark.style.setProperty("--trail-drift-x", `${Math.round(Math.random() * 44 - 22)}px`);
    spark.style.setProperty("--trail-turn", `${Math.round(Math.random() * 140 - 70)}deg`);
    spark.addEventListener("animationend", () => spark.remove(), { once: true });
    layer.append(spark);
    sparkCount += 1;
  }, { passive: true });
})();
