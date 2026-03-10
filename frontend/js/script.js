/* =====================================
   INDEX PAGE SCRIPT
===================================== */

/* ---------- ANIMATIONS ---------- */
const animatedElements = document.querySelectorAll(".animate");
const observerOptions = { root: null, rootMargin: "0px", threshold: 0.15 };

const animationObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.style.animationPlayState = "running";
    entry.target.style.opacity = "1";
    entry.target.style.transform = "translateY(0)";
    observer.unobserve(entry.target);
  });
}, observerOptions);

animatedElements.forEach((el) => {
  el.style.animationPlayState = "paused";
  animationObserver.observe(el);
});

/* ---------- SMOOTH SCROLL ---------- */
const scrollButtons = document.querySelectorAll("button.secondary");
scrollButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const featureSection = document.querySelector(".features-section");
    if (featureSection) {
      featureSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
});
