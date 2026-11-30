(() => {
  const root = document.documentElement;
  if (root.dataset.theme === "light" || root.dataset.theme === "dark") return;

  let theme = "light";
  try {
    const savedTheme = window.localStorage.getItem("prophets-theme");
    theme = savedTheme === "light" || savedTheme === "dark"
      ? savedTheme
      : window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  } catch {
    // Use the default if browser preferences are unavailable.
  }
  root.dataset.theme = theme;
})();
