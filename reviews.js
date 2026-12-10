// Loads live rating + reviews from Google Places (Maps JS API) when an API key is configured.
(function () {
  const cfg = window.SALON_CONFIG || {};
  if (!cfg.googleApiKey) return; // fallback: static "view on Google" links stay visible

  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const stars = (n) => {
    const full = Math.round(n || 0);
    return "★".repeat(full) + "☆".repeat(5 - full);
  };

  window.__initReviews = async function () {
    try {
      const { Place } = await google.maps.importLibrary("places");
      const { places } = await Place.searchByText({
        textQuery: cfg.placeQuery,
        fields: ["displayName", "rating", "userRatingCount", "reviews", "googleMapsURI"],
        maxResultCount: 1,
      });
      const p = places && places[0];
      if (!p) return;

      if (p.rating) {
        document.getElementById("rating-num").textContent = p.rating.toFixed(1);
        document.getElementById("rating-stars").textContent = stars(p.rating);
        document.getElementById("rating-count").textContent = `${p.userRatingCount || 0} Google reviews`;
        document.getElementById("rating-summary").hidden = false;
        document.getElementById("hero-rating-num").textContent = p.rating.toFixed(1);
        document.getElementById("hero-stars").textContent = stars(p.rating);
        document.getElementById("hero-rating-count").textContent = `${p.userRatingCount || 0} Google reviews`;
        document.getElementById("hero-rating").hidden = false;
      }
      if (p.googleMapsURI) document.getElementById("reviews-link").href = p.googleMapsURI;

      const grid = document.getElementById("review-grid");
      grid.innerHTML = (p.reviews || [])
        .filter((r) => r.text)
        .map((r) => {
          const a = r.authorAttribution || {};
          const photo = a.photoURI ? `<img src="${esc(a.photoURI)}" alt="" referrerpolicy="no-referrer" />` : "";
          const name = a.uri
            ? `<a href="${esc(a.uri)}" target="_blank" rel="noopener">${esc(a.displayName)}</a>`
            : esc(a.displayName);
          return `<article class="review">
            <div class="stars">${stars(r.rating)}</div>
            <p>${esc(r.text)}</p>
            <div class="author">${photo}<div><strong>${name}</strong><span>${esc(r.relativePublishTimeDescription)}</span></div></div>
          </article>`;
        })
        .join("");
      document.getElementById("powered").hidden = false;
    } catch (e) {
      console.warn("Could not load Google reviews:", e);
    }
  };

  const s = document.createElement("script");
  s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(cfg.googleApiKey)}&v=weekly&loading=async&callback=__initReviews`;
  s.async = true;
  document.head.appendChild(s);
})();
