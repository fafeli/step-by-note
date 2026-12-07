"use strict";
//Тема и меню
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

const burgerBtn = document.getElementById("burger-btn");
const navMenu = document.getElementById("nav-menu");
if (burgerBtn) {
  burgerBtn.addEventListener("click", () => navMenu.classList.toggle("active"));
}

//Данные
let userInstruments = JSON.parse(localStorage.getItem("userInstruments")) || [];
let userWorkouts = JSON.parse(localStorage.getItem("userWorkouts")) || [];

const instData = {
  guitar: { name: "Гитара", img: "../images/гитара.svg" },
  piano: { name: "Пианино", img: "../images/клавиши.svg" },
  drums: { name: "Барабаны", img: "../images/Барабан.svg" },
  violin: { name: "Скрипка", img: "../images/Скрипка.svg" },
};

const allPossibleInstruments = ["guitar", "piano", "drums", "violin"];

//Инструменты
const instList = document.getElementById("instruments-list");
const instModal = document.getElementById("instrument-modal");
const instChoicesContainer = document.getElementById("instrument-choices");
const instCancelBtn = document.getElementById("instrument-cancel");

function renderInstruments() {
  instList.innerHTML = "";

  userInstruments.forEach((inst) => {
    const div = document.createElement("div");
    div.className = "inst-circle";

    const img = document.createElement("img");
    img.src = instData[inst]?.img || "../images/гитара.svg";
    div.appendChild(img);

    const delBtn = document.createElement("button");
    delBtn.className = "inst-delete";
    delBtn.innerHTML = "×";
    delBtn.onclick = (e) => {
      e.stopPropagation();
      if (confirm("Удалить этот инструмент?")) {
        userInstruments = userInstruments.filter((i) => i !== inst);
        localStorage.setItem(
          "userInstruments",
          JSON.stringify(userInstruments),
        );
        renderInstruments();
      }
    };
    div.appendChild(delBtn);
    instList.appendChild(div);
  });

  const available = allPossibleInstruments.filter(
    (i) => !userInstruments.includes(i),
  );

  if (available.length > 0) {
    const addBtn = document.createElement("div");
    addBtn.className = "inst-circle add-btn";
    addBtn.innerHTML = `<svg viewBox="0 0 24 24" stroke-width="1.5" style="width:32px;height:32px;stroke:var(--primary)"><path d="M12 5v14M5 12h14"/></svg>`;

    addBtn.onclick = () => {
      instChoicesContainer.innerHTML = "";
      available.forEach((instKey) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn-outline";
        btn.style.width = "100%";
        btn.style.marginBottom = "10px";
        btn.textContent = instData[instKey].name;

        btn.onclick = () => {
          userInstruments.push(instKey);
          localStorage.setItem(
            "userInstruments",
            JSON.stringify(userInstruments),
          );
          renderInstruments();
          instModal.classList.remove("active");
        };
        instChoicesContainer.appendChild(btn);
      });
      instModal.classList.add("active");
    };
    instList.appendChild(addBtn);
  }
}

if (instCancelBtn)
  instCancelBtn.onclick = () => instModal.classList.remove("active");
if (instModal)
  instModal.onclick = (e) => {
    if (e.target === instModal) instModal.classList.remove("active");
  };

renderInstruments();

//Серия
const getLocalDateStr = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function calculateStreak() {
  if (userWorkouts.length === 0) return { streak: 0, isActiveToday: false };
  const uniqueDates = [...new Set(userWorkouts.map((w) => w.dateStr))].sort(
    (a, b) => new Date(b) - new Date(a),
  );
  const today = new Date();
  const todayStr = getLocalDateStr(today);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = getLocalDateStr(yesterday);

  const isActiveToday = uniqueDates.includes(todayStr);

  if (uniqueDates[0] !== todayStr && uniqueDates[0] !== yesterdayStr) {
    return { streak: 0, isActiveToday: false };
  }

  let streak = 1;
  let currentDate = new Date(uniqueDates[0]);

  for (let i = 1; i < uniqueDates.length; i++) {
    const prevDate = new Date(uniqueDates[i]);
    const diffTime = Math.abs(currentDate - prevDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      streak++;
      currentDate = prevDate;
    } else {
      break;
    }
  }
  return { streak: streak, isActiveToday: isActiveToday };
}

function updateStreak() {
  const streakCountEl = document.getElementById("streak-count");
  const streakTextEl = document.getElementById("streak-text");
  const clefIcon = document.getElementById("clef-icon");
  const result = calculateStreak();

  if (streakCountEl) streakCountEl.textContent = result.streak;

  if (result.isActiveToday) {
    clefIcon.classList.remove("inactive");
    streakTextEl.textContent = "Вы молодец!";
  } else {
    clefIcon.classList.add("inactive");
    streakTextEl.textContent =
      result.streak > 0
        ? "Не забудьте позаниматься сегодня!"
        : "Начните заниматься!";
  }
}

//Календарь
let currentDate = new Date();
const monthNames = [
  "Январь",
  "Февраль",
  "Март",
  "Апрель",
  "Май",
  "Июнь",
  "Июль",
  "Август",
  "Сентябрь",
  "Октябрь",
  "Ноябрь",
  "Декабрь",
];

function renderCalendar() {
  const monthYearEl = document.getElementById("month-year");
  const daysContainer = document.getElementById("calendar-days");
  if (!monthYearEl || !daysContainer) return;

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  monthYearEl.textContent = `${monthNames[month]} ${year}`;
  daysContainer.innerHTML = "";

  let firstDay = new Date(year, month, 1).getDay();
  if (firstDay === 0) firstDay = 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  for (let i = 1; i < firstDay; i++) {
    const empty = document.createElement("div");
    empty.className = "cal-day empty";
    daysContainer.appendChild(empty);
  }

  const todayStr = getLocalDateStr();
  const workoutDates = userWorkouts.map((w) => w.dateStr);

  for (let i = 1; i <= daysInMonth; i++) {
    const day = document.createElement("div");
    day.className = "cal-day";
    day.textContent = i;
    const loopDateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(i).padStart(2, "0")}`;
    if (loopDateStr === todayStr) day.classList.add("today");
    if (workoutDates.includes(loopDateStr)) day.classList.add("has-record");
    daysContainer.appendChild(day);
  }
}

const prevMonthBtn = document.getElementById("prev-month");
const nextMonthBtn = document.getElementById("next-month");
if (prevMonthBtn)
  prevMonthBtn.onclick = () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar();
  };
if (nextMonthBtn)
  nextMonthBtn.onclick = () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar();
  };

//График
function renderChart() {
  const container = document.getElementById("chart-bars");
  if (!container) return;

  container.innerHTML = "";
  const today = new Date();
  const dayOfWeek = today.getDay() || 7;
  const monday = new Date(today);
  monday.setDate(today.getDate() - dayOfWeek + 1);
  const chartData = [0, 0, 0, 0, 0, 0, 0];

  userWorkouts.forEach((w) => {
    const wDate = new Date(w.dateStr);
    const diffTime = wDate - monday;
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays >= 0 && diffDays < 7) {
      chartData[diffDays] += parseInt(w.time) / 60;
    }
  });

  const maxVal = Math.max(3, ...chartData);
  chartData.forEach((hours) => {
    const wrapper = document.createElement("div");
    wrapper.className = "bar-wrapper";
    const bar = document.createElement("div");
    bar.className = "bar";
    bar.style.height = `${(hours / maxVal) * 100}%`;
    wrapper.appendChild(bar);
    container.appendChild(wrapper);
  });
}

//Список занятий
const recentList = document.getElementById("recent-list");

function renderWorkouts() {
  if (!recentList) return;
  recentList.innerHTML = "";

  if (userWorkouts.length === 0) {
    recentList.innerHTML = `<p style="text-align: center; color: var(--text-muted); margin-top: 20px;">У вас пока нет записей. Нажмите «+ Добавить», чтобы начать!</p>`;
  } else {
    const sorted = [...userWorkouts].sort(
      (a, b) => new Date(b.dateStr) - new Date(a.dateStr),
    );
    const recent = sorted.slice(0, 3);

    recent.forEach((w) => {
      const item = document.createElement("div");
      item.className = "workout-item";
      const d = new Date(w.dateStr);
      const dateStrFormatted = `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;

      item.innerHTML = `
        <div class="workout-info">
          <div class="workout-title">${w.title}</div>
          <div class="workout-date">${dateStrFormatted} • ${w.instrument}</div>
        </div>
        <div class="workout-stat">${w.time} мин</div>
        <div class="workout-stat">${w.bpm} BPM</div>
        <div class="workout-actions">
          <button class="icon-btn edit" onclick="openEditModal(${w.id})">
            <img src="../images/карандаш.svg" alt="Ред.">
          </button>
          <button class="icon-btn delete" onclick="deleteWorkout(${w.id})">
            <img src="../images/корзина.svg" alt="Удал.">
          </button>
        </div>
      `;
      recentList.appendChild(item);
    });
  }

  updateStreak();
  renderCalendar();
  renderChart();
}

window.deleteWorkout = function (id) {
  if (confirm("Удалить эту запись?")) {
    userWorkouts = userWorkouts.filter((w) => w.id !== id);
    localStorage.setItem("userWorkouts", JSON.stringify(userWorkouts));
    renderWorkouts();
  }
};

//Модальное окно
const modal = document.getElementById("workout-modal");
const form = document.getElementById("workout-form");
const btnAdd = document.getElementById("add-workout-btn");
const btnCancel = document.getElementById("modal-cancel");
const modalTitle = document.getElementById("modal-title");
const editIdInput = document.getElementById("edit-id");

// Элементы кастомного селекта
const hiddenSelect = document.getElementById("modal-instrument");
const customOptionsList = document.getElementById("modal-instrument-options");
const customLabel = document.querySelector(
  "#modal-instrument-custom .select-label",
);
const customTrigger = document.querySelector(
  "#modal-instrument-custom .select-trigger",
);
const customWrapper = document.getElementById("modal-instrument-custom");

// Обработчик открытия/закрытия кастомного селекта
customTrigger.onclick = (e) => {
  e.stopPropagation();
  customWrapper.classList.toggle("open");
};
document.addEventListener("click", (e) => {
  if (!e.target.closest("#modal-instrument-custom")) {
    customWrapper.classList.remove("open");
  }
});

// Функция обновления списка инструментов в модалке
function updateModalInstruments(selectedValue = null) {
  hiddenSelect.innerHTML = "";
  customOptionsList.innerHTML = "";

  // Если нет инструментов, берем все доступные
  const instrumentsToShow =
    userInstruments.length > 0 ? userInstruments : allPossibleInstruments;

  instrumentsToShow.forEach((inst, index) => {
    const name = instData[inst].name;

    // Скрытый option
    const option = document.createElement("option");
    option.value = name;
    option.textContent = name;
    hiddenSelect.appendChild(option);

    // Визуальный li
    const li = document.createElement("li");
    li.textContent = name;
    li.dataset.value = name;

    const isSelected = selectedValue ? name === selectedValue : index === 0;

    if (isSelected) {
      li.classList.add("active");
      customLabel.textContent = name;
      hiddenSelect.value = name;
    }

    li.addEventListener("click", () => {
      customLabel.textContent = name;
      customOptionsList
        .querySelectorAll("li")
        .forEach((el) => el.classList.remove("active"));
      li.classList.add("active");
      customWrapper.classList.remove("open");
      hiddenSelect.value = name;
    });

    customOptionsList.appendChild(li);
  });
}

if (btnAdd) {
  btnAdd.onclick = () => {
    form.reset();
    editIdInput.value = "";
    modalTitle.textContent = "Добавить запись";
    document.getElementById("modal-date").value = getLocalDateStr();
    updateModalInstruments();
    modal.classList.add("active");
  };
}

window.openEditModal = function (id) {
  const workout = userWorkouts.find((w) => w.id === id);
  if (!workout) return;

  form.reset();
  modalTitle.textContent = "Редактировать запись";
  editIdInput.value = workout.id;

  updateModalInstruments(workout.instrument);

  document.getElementById("modal-date").value = workout.dateStr;
  document.getElementById("modal-exercise").value = workout.title;
  document.getElementById("modal-time").value = workout.time;
  document.getElementById("modal-bpm").value = workout.bpm;

  modal.classList.add("active");
};

if (btnCancel) btnCancel.onclick = () => modal.classList.remove("active");
if (modal)
  modal.onclick = (e) => {
    if (e.target === modal) modal.classList.remove("active");
  };

if (form) {
  form.onsubmit = (e) => {
    e.preventDefault();
    const editId = editIdInput.value;

    const workoutData = {
      instrument: hiddenSelect.value,
      dateStr: document.getElementById("modal-date").value,
      title: document.getElementById("modal-exercise").value,
      time: document.getElementById("modal-time").value,
      bpm: document.getElementById("modal-bpm").value,
    };

    if (editId) {
      const index = userWorkouts.findIndex((w) => w.id == editId);
      if (index !== -1)
        userWorkouts[index] = { ...userWorkouts[index], ...workoutData };
    } else {
      userWorkouts.push({ id: Date.now(), ...workoutData });
    }

    localStorage.setItem("userWorkouts", JSON.stringify(userWorkouts));
    renderWorkouts();
    modal.classList.remove("active");
    form.reset();
  };
}

renderCalendar();
renderWorkouts();
