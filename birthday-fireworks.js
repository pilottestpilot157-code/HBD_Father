(() => {
  let canvas = document.getElementById("birthday-fireworks");
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.id = "birthday-fireworks";
    canvas.className = "birthday-fireworks";
    canvas.setAttribute("aria-hidden", "true");
    document.body.prepend(canvas);
  }

  const context = canvas.getContext("2d");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const colors = ["#f4d58d", "#d8b15e", "#fff4ca", "#e78f9c", "#72c3d4", "#ffffff", "#ff9f43", "#b8e986"];
  let width = 0;
  let height = 0;
  let scale = 1;
  let rockets = [];
  let particles = [];
  let lastBurstAt = 0;
  let animationId;

  function resize() {
    scale = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(scale, 0, 0, scale, 0, 0);
  }

  function launch(x = Math.random() * width, y = 110 + Math.random() * (height * 0.42)) {
    rockets.push({
      x: x + (Math.random() * 80 - 40),
      y: height,
      targetX: x,
      targetY: y,
      age: 0,
      color: colors[Math.floor(Math.random() * colors.length)],
    });
  }

  function burst(x, y, color) {
    const count = width < 600 ? 52 : 84;
    const ringColor = color;
    for (let index = 0; index < count; index += 1) {
      const angle = (Math.PI * 2 * index) / count + Math.random() * 0.12;
      const speed = 2.2 + Math.random() * 5.2;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 0.032,
        drag: 0.981,
        alpha: 1,
        decay: 0.006 + Math.random() * 0.007,
        radius: 1.1 + Math.random() * 1.8,
        color: index % 4 === 0 ? colors[(colors.indexOf(ringColor) + 2) % colors.length] : ringColor,
      });
    }

    for (let index = 0; index < (width < 600 ? 18 : 32); index += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.8 + Math.random() * 2.6;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 0.025,
        drag: 0.988,
        alpha: 0.9,
        decay: 0.012 + Math.random() * 0.012,
        radius: 0.7 + Math.random(),
        color: "#fff4ca",
      });
    }
  }

  function draw() {
    context.clearRect(0, 0, width, height);

    rockets = rockets.filter((rocket) => {
      rocket.age += 1;
      const progress = Math.min(1, rocket.age / 55);
      const eased = 1 - Math.pow(1 - progress, 3);
      const x = rocket.x + (rocket.targetX - rocket.x) * eased;
      const y = rocket.y + (rocket.targetY - rocket.y) * eased;

      context.beginPath();
      context.moveTo(rocket.x + (rocket.targetX - rocket.x) * Math.max(0, eased - 0.06),
        rocket.y + (rocket.targetY - rocket.y) * Math.max(0, eased - 0.06));
      context.lineTo(x, y);
      context.strokeStyle = `${rocket.color}b3`;
      context.lineWidth = 1.5;
      context.stroke();

      if (progress >= 1) {
        burst(rocket.targetX, rocket.targetY, rocket.color);
        return false;
      }
      return true;
    });

    particles = particles.filter((particle) => {
      particle.vx *= particle.drag;
      particle.vy = particle.vy * particle.drag + particle.gravity;
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.alpha -= particle.decay;
      if (particle.alpha <= 0) return false;

      context.globalAlpha = particle.alpha;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fillStyle = particle.color;
      context.shadowColor = particle.color;
      context.shadowBlur = 8;
      context.fill();
      context.shadowBlur = 0;
      return true;
    });
    context.globalAlpha = 1;

    const now = performance.now();
    if (now - lastBurstAt > 900 && rockets.length < 5) {
      const launchCount = width < 600 ? 2 : 3;
      for (let index = 0; index < launchCount; index += 1) {
        window.setTimeout(() => launch(), index * 130);
      }
      lastBurstAt = now;
    }

    animationId = window.requestAnimationFrame(draw);
  }

  function handleClick(event) {
    if (reducedMotion.matches) return;
    launch(event.clientX, Math.max(90, event.clientY - 40));
  }

  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("pointerdown", handleClick, { passive: true });

  if (!reducedMotion.matches) {
    for (let index = 0; index < (width < 600 ? 5 : 8); index += 1) {
      window.setTimeout(() => launch(), index * 220);
    }
    animationId = window.requestAnimationFrame(draw);
  }

  reducedMotion.addEventListener("change", (event) => {
    if (event.matches) {
      window.cancelAnimationFrame(animationId);
      context.clearRect(0, 0, width, height);
    } else {
      launch(width * 0.5, height * 0.28);
      animationId = window.requestAnimationFrame(draw);
    }
  });
})();
