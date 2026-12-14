const root = document.documentElement;
const themeToggle = document.querySelector("[data-theme-toggle]");
const menuToggle = document.querySelector("[data-menu-toggle]");
const navigation = document.querySelector("[data-nav]");
const header = document.querySelector("[data-header]");
const themeColor = document.querySelector('meta[name="theme-color"]');
const savedTheme = localStorage.getItem("theme");
const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

function setTheme(theme) {
  root.dataset.theme = theme;
  localStorage.setItem("theme", theme);
  themeToggle.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
  themeColor.setAttribute("content", theme === "dark" ? "#11120f" : "#f5f3ec");
}

setTheme(savedTheme || (systemPrefersDark ? "dark" : "light"));
themeToggle.addEventListener("click", () => setTheme(root.dataset.theme === "dark" ? "light" : "dark"));

function closeMenu() {
  navigation.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation");
  document.body.classList.remove("menu-open");
}

menuToggle.addEventListener("click", () => {
  const isOpen = navigation.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  document.body.classList.toggle("menu-open", isOpen);
});
navigation.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
window.addEventListener("resize", () => { if (window.innerWidth > 760) closeMenu(); });
window.addEventListener("scroll", () => header.classList.toggle("scrolled", window.scrollY > 12), { passive: true });
document.querySelector("[data-year]").textContent = new Date().getFullYear();

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("visible");
    observer.unobserve(entry.target);
  });
}, { threshold: 0.12 });
document.querySelectorAll("[data-reveal]").forEach((element) => revealObserver.observe(element));

const particleCanvas = document.querySelector("[data-hero-particles]");

if (particleCanvas) {
  const context = particleCanvas.getContext("2d");
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const palette = ["#ff6b4a", "#7de2db", "#d7ff43", "#aaa99f"];
  let particles = [];
  let canvasWidth = 0;
  let canvasHeight = 0;
  let animationFrame;
  let lastTime = 0;
  let heroIsVisible = true;

  function createParticles() {
    const targetCount = Math.max(16, Math.min(28, Math.round(canvasWidth / 58)));
    particles = Array.from({ length: targetCount }, (_, index) => ({
      x: Math.random() * canvasWidth,
      y: Math.random() * canvasHeight,
      radius: index % 7 === 0 ? 2.2 : 1.35,
      velocityX: (Math.random() - 0.5) * 0.11,
      velocityY: (Math.random() - 0.5) * 0.09,
      color: palette[index % palette.length]
    }));
  }

  function resizeParticles() {
    const bounds = particleCanvas.getBoundingClientRect();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvasWidth = bounds.width;
    canvasHeight = bounds.height;
    particleCanvas.width = Math.round(canvasWidth * pixelRatio);
    particleCanvas.height = Math.round(canvasHeight * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    createParticles();
    drawParticles(0, false);
  }

  function drawParticles(elapsed, move = true) {
    context.clearRect(0, 0, canvasWidth, canvasHeight);

    particles.forEach((particle, index) => {
      if (move) {
        particle.x += particle.velocityX * elapsed;
        particle.y += particle.velocityY * elapsed;
        if (particle.x < -20) particle.x = canvasWidth + 20;
        if (particle.x > canvasWidth + 20) particle.x = -20;
        if (particle.y < -20) particle.y = canvasHeight + 20;
        if (particle.y > canvasHeight + 20) particle.y = -20;
      }

      for (let nextIndex = index + 1; nextIndex < particles.length; nextIndex += 1) {
        const nextParticle = particles[nextIndex];
        const distance = Math.hypot(particle.x - nextParticle.x, particle.y - nextParticle.y);
        if (distance > 145) continue;
        context.globalAlpha = (1 - distance / 145) * 0.13;
        context.strokeStyle = particle.color;
        context.lineWidth = 0.7;
        context.beginPath();
        context.moveTo(particle.x, particle.y);
        context.lineTo(nextParticle.x, nextParticle.y);
        context.stroke();
      }

      context.globalAlpha = particle.radius > 2 ? 0.75 : 0.52;
      context.fillStyle = particle.color;
      context.shadowColor = particle.color;
      context.shadowBlur = particle.radius > 2 ? 12 : 7;
      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fill();
      context.shadowBlur = 0;
    });

    context.globalAlpha = 1;
  }

  function animateParticles(time) {
    const elapsed = Math.min(time - lastTime || 16, 32);
    lastTime = time;
    drawParticles(elapsed, true);
    if (heroIsVisible && !motionPreference.matches) animationFrame = requestAnimationFrame(animateParticles);
  }

  function updateParticleMotion() {
    cancelAnimationFrame(animationFrame);
    lastTime = 0;
    if (motionPreference.matches || !heroIsVisible) {
      drawParticles(0, false);
      return;
    }
    animationFrame = requestAnimationFrame(animateParticles);
  }

  new IntersectionObserver(([entry]) => {
    heroIsVisible = entry.isIntersecting;
    updateParticleMotion();
  }, { threshold: 0.02 }).observe(particleCanvas.closest(".hero"));

  window.addEventListener("resize", resizeParticles);
  motionPreference.addEventListener("change", updateParticleMotion);
  resizeParticles();
  updateParticleMotion();
}
