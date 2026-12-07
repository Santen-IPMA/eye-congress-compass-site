// Site settings. Change these without touching app code.
window.COMPASS_CONFIG = {
  // No API on this static copy; team votes stay in the browser.
  api: "",

  // Default focus areas; users can change them on the page.
  focusAreas: ["glaucoma", "myopia", "ocular-surface", "rare"],

  // Registration guess (EUR) when the industry fee is not published, by scope.
  costs: {
    regFallback: { "Global": 1200, "Regional": 900, "National": 500, "Subspecialty": 600 }
  },

  // Default weights (0–5) for the priority score.
  weights: { portfolio: 3, market: 3, visibility: 2, abstract: 2 }
};
