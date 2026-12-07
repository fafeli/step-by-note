"use strict";
// Переключатель темы
const themeSwitch = document.getElementById("theme-switch");

const savedTheme = localStorage.getItem("theme");
if (savedTheme === "dark") {
  document.body.classList.add("dark-theme");
  if (themeSwitch) themeSwitch.checked = true;
}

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

//Бургер меню
const burgerBtn = document.getElementById("burger-btn");
const navMenu = document.getElementById("nav-menu");

if (burgerBtn) {
  burgerBtn.addEventListener("click", () => {
    navMenu.classList.toggle("active");
  });
}

//Кастомные селекторы
const customSelects = document.querySelectorAll(".custom-select");

customSelects.forEach((selectWrapper) => {
  const trigger = selectWrapper.querySelector(".select-trigger");
  const label = selectWrapper.querySelector(".select-label");
  const options = selectWrapper.querySelectorAll(".select-options li");
  const hiddenSelect = selectWrapper.querySelector("select");

  // Открытие/закрытие списка
  trigger.addEventListener("click", (e) => {
    e.stopPropagation(); // Предотвращаем закрытие другими кликами
    customSelects.forEach((other) => {
      if (other !== selectWrapper) other.classList.remove("open");
    });
    selectWrapper.classList.toggle("open");
  });

  // Выбор пункта
  options.forEach((option) => {
    option.addEventListener("click", () => {
      const value = option.getAttribute("data-value");
      const text = option.textContent;

      // Обновляем UI кастомного селекта
      label.textContent = text;
      options.forEach((opt) => opt.classList.remove("active"));
      option.classList.add("active");
      selectWrapper.classList.remove("open");

      // Синхронизируем со скрытым <select> и вызываем фильтрацию
      if (hiddenSelect) {
        hiddenSelect.value = value;
        hiddenSelect.dispatchEvent(new Event("change"));
      }
    });
  });
});

// Закрытие списков по клику вне их области
document.addEventListener("click", (e) => {
  if (!e.target.closest(".custom-select")) {
    customSelects.forEach((select) => select.classList.remove("open"));
  }
});

//Генерация упражнений
const instrumentsData = [
  { id: "guitar", name: "Гитара" },
  { id: "piano", name: "Пианино" },
  { id: "drums", name: "Барабаны" },
  { id: "violin", name: "Скрипка" },
];

const levelsData = [
  { id: "beginner", name: "Начальный" },
  { id: "intermediate", name: "Средний" },
  { id: "advanced", name: "Продвинутый" },
];

const typesData = [
  { id: "scales", name: "Гаммы" },
  { id: "chords", name: "Аккорды" },
  { id: "rhythm", name: "Ритм" },
  { id: "technique", name: "Техника" },
];

const baseNames = [
  "Бой четверка",
  "Гамма C-dur",
  "Перебор",
  "Staccato",
  "Хроматизм",
  "Блюзовая гамма",
  "Ритм 4/4",
  "Аккорды Am, Dm",
  "Легато",
  "Арпеджио",
  "Пунктирный ритм",
  "Синкопа",
  "Форшлаг",
  "Тремоло",
  "Восьмые ноты",
  "Шестнадцатые",
  "Триоли",
  "Скольжение",
  "Баррэ",
  "Вибрато",
];

function generateUniqueName(index) {
  const base = baseNames[index % baseNames.length];
  const suffix = Math.floor(index / baseNames.length) + 1;
  return suffix > 1 ? `${base} (Вариация ${suffix})` : base;
}

// Создаем 60 уникальных упражнений
const allExercises = Array.from({ length: 60 }, (_, i) => {
  const inst = instrumentsData[i % instrumentsData.length];
  const lvl = levelsData[Math.floor(i / 4) % levelsData.length];
  const type = typesData[Math.floor(i / 12) % typesData.length];
  const title = generateUniqueName(i);

  // Генерация случайного, но стабильного времени и BPM
  const time = Math.floor((i * 3) % 20) + 5 + " мин";
  const bpm = 60 + ((i * 7) % 80) + " BPM";

  return {
    id: i + 1,
    title: title,
    instrument: inst.id,
    instrumentName: inst.name,
    level: lvl.id,
    levelName: lvl.name,
    type: type.id,
    typeName: type.name,
    desc: `Упражнение для развития техники. Уровень: ${lvl.name}.`,
    time: time,
    bpm: bpm,
  };
});

//Логика фильтрации
const itemsPerPage = 12;
let currentPage = 1;
let filteredExercises = [...allExercises];

const container = document.getElementById("cards-container");
const template = document.getElementById("card-template");
const paginationContainer = document.getElementById("pagination-container");

// Ссылки на скрытые селекты
const searchInput = document.getElementById("search");
const filterInstruments = document.getElementById("instruments");
const filterLevel = document.getElementById("level");
const filterTypes = document.getElementById("types");

function renderCards(page) {
  if (!container) return;
  container.innerHTML = "";

  const startIndex = (page - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const pageItems = filteredExercises.slice(startIndex, endIndex);

  if (pageItems.length === 0) {
    container.innerHTML =
      '<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted);">Ничего не найдено. Попробуйте изменить фильтры.</p>';
    return;
  }

  pageItems.forEach((item) => {
    const clone = template.content.cloneNode(true);

    clone.querySelector(".card-title").textContent = item.title;
    clone.querySelector(".card-badge").textContent = item.instrumentName;
    clone.querySelector(".description").textContent = item.desc;
    clone.querySelector(".time").textContent = item.time;
    clone.querySelector(".temp").textContent = item.bpm;

    container.appendChild(clone);
  });
}

function renderPagination() {
  if (!paginationContainer) return;
  paginationContainer.innerHTML = "";
  const totalPages = Math.ceil(filteredExercises.length / itemsPerPage);

  if (totalPages <= 1) return;

  // Кнопка Назад
  if (currentPage > 1) {
    const prevBtn = document.createElement("button");
    prevBtn.textContent = "←";
    prevBtn.addEventListener("click", () => {
      currentPage--;
      updateUI();
    });
    paginationContainer.appendChild(prevBtn);
  }

  // Кнопки с цифрами
  for (let i = 1; i <= totalPages; i++) {
    const btn = document.createElement("button");
    btn.textContent = i;
    if (i === currentPage) btn.classList.add("active");

    btn.addEventListener("click", () => {
      currentPage = i;
      updateUI();
    });
    paginationContainer.appendChild(btn);
  }

  // Кнопка Вперед
  if (currentPage < totalPages) {
    const nextBtn = document.createElement("button");
    nextBtn.textContent = "→";
    nextBtn.addEventListener("click", () => {
      currentPage++;
      updateUI();
    });
    paginationContainer.appendChild(nextBtn);
  }
}

function updateUI() {
  renderCards(currentPage);
  renderPagination();
}

function applyFilters() {
  if (!searchInput) return;

  const searchText = searchInput.value.toLowerCase();
  const instValue = filterInstruments.value;
  const levelValue = filterLevel.value;
  const typeValue = filterTypes.value;

  filteredExercises = allExercises.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(searchText);
    const matchesInst = instValue === "" || item.instrument === instValue;
    const matchesLevel = levelValue === "" || item.level === levelValue;
    const matchesType = typeValue === "" || item.type === typeValue;

    return matchesSearch && matchesInst && matchesLevel && matchesType;
  });

  currentPage = 1;
  updateUI();
}

if (searchInput) {
  searchInput.addEventListener("input", applyFilters);
  filterInstruments.addEventListener("change", applyFilters);
  filterLevel.addEventListener("change", applyFilters);
  filterTypes.addEventListener("change", applyFilters);
}

if (document.getElementById("cards-container")) {
  updateUI();
}
