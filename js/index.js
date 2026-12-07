"use strict";
const themeSwitch = document.getElementById("theme-switch");

// Проверка сохраненной темы при загрузке
const savedTheme = localStorage.getItem("theme");
if (savedTheme === "dark") {
  document.body.classList.add("dark-theme");
  if (themeSwitch) themeSwitch.checked = true;
}

// Переключение темы
if (themeSwitch) {
  themeSwitch.addEventListener("change", () => {
    if (themeSwitch.checked) {
      document.body.classList.add("dark-theme");
      localStorage.setItem("theme", "dark");
    } else {
      document.body.classList.remove("dark-theme");
      localStorage.setItem("theme", "light");
    }
  });
}

// Бургер-меню
const burgerBtn = document.getElementById("burger-btn");
const navMenu = document.getElementById("nav-menu");

if (burgerBtn) {
  burgerBtn.addEventListener("click", () => {
    navMenu.classList.toggle("active");
  });
}
