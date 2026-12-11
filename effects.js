(() => {
  const canvas = document.getElementById("ambient-effects");
  if (!canvas) return;

  const context = canvas.getContext("2d");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let width = 0;
  let height = 0;
  let particles = [];
  let animationId;

  function resize() {
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(scale, 0, 0, scale, 0, 0);

    const count = Math.max(18, Math.min(42, Math.round(width / 28)));
    particles = Array.from({ length: count }, (_, index) => ({
      x: (index * 83 + Math.random() * width) % width,
      y: Math.random() * height,
      radius: 0.5 + Math.random() * 1.2,
      speed: 0.08 + Math.random() * 0.18,
      opacity: 0.12 + Math.random() * 0.38,
      phase: Math.random() * Math.PI * 2,
    }));
  }

  function draw(time) {
    context.clearRect(0, 0, width, height);

    particles.forEach((particle) => {
      particle.y -= particle.speed;
      if (particle.y < -5) {
        particle.y = height + 5;
        particle.x = Math.random() * width;
      }

      const pulse = 0.65 + Math.sin(time * 0.001 + particle.phase) * 0.35;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fillStyle = `rgba(220, 195, 150, ${particle.opacity * pulse})`;
      context.fill();
    });

    animationId = window.requestAnimationFrame(draw);
  }

  function handlePointer(event) {
    const x = event.clientX;
    const y = event.clientY;
    document.documentElement.style.setProperty("--glow-x", `${x}px`);
    document.documentElement.style.setProperty("--glow-y", `${y}px`);

    const card = document.querySelector(".welcome-card");
    if (card) {
      card.style.setProperty("--card-x", `${(x / width - 0.5) * 5}px`);
      card.style.setProperty("--card-y", `${(y / height - 0.5) * 5}px`);
    }
  }

  function resetPointer() {
    document.querySelector(".welcome-card")?.style.setProperty("--card-x", "0px");
    document.querySelector(".welcome-card")?.style.setProperty("--card-y", "0px");
  }

  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", handlePointer, { passive: true });
  document.querySelector(".countdown-page")?.addEventListener("pointerleave", resetPointer);

  if (!reducedMotion.matches) {
    animationId = window.requestAnimationFrame(draw);
  }

  reducedMotion.addEventListener("change", (event) => {
    if (event.matches) {
      window.cancelAnimationFrame(animationId);
      context.clearRect(0, 0, width, height);
    } else {
      animationId = window.requestAnimationFrame(draw);
    }
  });
})();
