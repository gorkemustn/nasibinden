const THEMES = {
  light: { icon: "🌙", label: "Gece Teması", message: "Klasik temaya dönüldü." },
  dark: { icon: "☀️", label: "Klasik Tema", message: "Gece Teması açıldı." },
};

const getCurrentTheme = () => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

function applyTheme(theme) {
  if (theme === "dark") {
    document.documentElement.dataset.theme = "dark";
  } else {
    delete document.documentElement.dataset.theme;
  }
  const { icon, label } = THEMES[theme];
  const button = document.getElementById("themeToggle");
  button.querySelector(".theme-icon").textContent = icon;
  button.querySelector(".theme-label").textContent = label;
  button.title = "Temayı değiştir";
  button.setAttribute("aria-pressed", String(theme === "dark"));
  writeStorage("theme", theme);
}

function toggleTheme() {
  const nextTheme = getCurrentTheme() === "dark" ? "light" : "dark";
  const root = document.documentElement;
  root.classList.add("theme-transition");
  applyTheme(nextTheme);
  setTimeout(() => root.classList.remove("theme-transition"), 400);
  showToast(THEMES[nextTheme].message);
}

applyTheme(getCurrentTheme());
