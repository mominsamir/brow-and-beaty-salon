// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// Mobile menu
const toggle = document.querySelector(".nav-toggle");
const links = document.querySelector(".nav-links");
toggle.addEventListener("click", () => {
  const open = links.classList.toggle("open");
  toggle.setAttribute("aria-expanded", open);
});
links.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    links.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  })
);

// Reveal on scroll
const items = document.querySelectorAll(".card, .about-inner > *, .visit-inner > *, .gallery-grid img, .result, section h2");
items.forEach((el) => el.classList.add("reveal"));
const io = new IntersectionObserver(
  (entries) =>
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        io.unobserve(e.target);
      }
    }),
  { threshold: 0.15 }
);
items.forEach((el) => io.observe(el));

// Hours: highlight today and show open/closed (salon time, Toronto)
(function () {
  const OPEN = 9, CLOSE = 21; // 9 AM – 9 PM, every day
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Toronto", weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (t) => parts.find((p) => p.type === t).value;
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  const hour = +get("hour") + +get("minute") / 60;

  const row = document.querySelector(`#hours tr[data-day="${day}"]`);
  if (row) row.classList.add("today");

  const status = document.getElementById("open-status");
  const open = hour >= OPEN && hour < CLOSE;
  status.textContent = open ? "Open now" : "Closed now";
  status.classList.add(open ? "is-open" : "is-closed");
})();
