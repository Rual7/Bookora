(function () {
  var theme = "light";
  try {
    var stored = localStorage.getItem("bookora-theme");
    if (stored === "light" || stored === "dark") {
      theme = stored;
    } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
      theme = "dark";
    }
  } catch {
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      theme = "dark";
    }
  }
  document.documentElement.dataset.theme = theme;
})();
