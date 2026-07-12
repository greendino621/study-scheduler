const STORAGE_KEY = "elementary-study-scheduler-v1";
const PANEL_WIDTH_KEY = "elementary-study-panel-width-v1";
const textDecoder = document.createElement("textarea");

function ko(value) {
  textDecoder.innerHTML = value;
  return textDecoder.value;
}

const words = {
  days: [
    ko("&#51068;"),
    ko("&#50900;"),
    ko("&#54868;"),
    ko("&#49688;"),
    ko("&#47785;"),
    ko("&#44552;"),
    ko("&#53664;")
  ],
  defaultStudies: [
    ko("&#48128;&#53356;&#54000;(&#50900;)"),
    ko("&#48128;&#53356;&#54000;(&#54868;)"),
    ko("&#48128;&#53356;&#54000;(&#49688;)"),
    ko("&#48128;&#53356;&#54000;(&#47785;)"),
    ko("&#48128;&#53356;&#54000;(&#44552;)")
  ],
  todayIs: ko("&#50724;&#45720;&#51008; "),
  month: ko("&#50900; "),
  day: ko("&#51068;"),
  weekday: ko("&#50836;&#51068;"),
  today: ko("&#50724;&#45720;"),
  deleteWord: ko("&#xC0AD;&#xC81C;"),
  editWord: ko("&#xC218;&#xC815;"),
  addSchedule: ko("&#xC77C;&#xC815; &#xCD94;&#xAC00;"),
  editSchedule: ko("&#xC77C;&#xC815; &#xC218;&#xC815;"),
  weeklyRepeat: ko(" &#183; &#xB9E4;&#xC8FC; &#xBC18;&#xBCF5;"),
  doneCheck: ko(" &#xC644;&#xB8CC; &#xCCB4;&#xD06C;"),
  enterStudyName: ko("&#44277;&#48512; &#xC774;&#xB984;&#xC744; &#xC785;&#xB825;&#xD574; &#xC8FC;&#xC138;&#xC694;."),
  savedDataError: ko("&#xC800;&#xC7A5;&#xB41C; &#xB370;&#xC774;&#xD130;&#xB97C; &#xC77D;&#xC9C0; &#xBABB;&#xD588;&#xC2B5;&#xB2C8;&#xB2E4;."),
  studyDeleteAsk: ko(" &#44277;&#48512;&#47785;&#47197;&#xC744; &#xC815;&#xB9D0; &#xC0AD;&#xC81C;&#xD560;&#xAE4C;&#xC694;?"),
  scheduleDeleteAsk: ko(" &#xC77C;&#xC815;&#xC744; &#xC815;&#xB9D0; &#xC0AD;&#xC81C;&#xD560;&#xAE4C;&#xC694;?"),
  weeklyDot: ko(" &#183; "),
  holidays: {
    newYear: ko("&#xC2E0;&#xC815;"),
    seollal: ko("&#xC124;&#xB0A0;"),
    marchFirst: ko("3&#183;1&#xC808;"),
    childrensDay: ko("&#xC5B4;&#xB9B0;&#xC774;&#xB0A0;"),
    buddha: ko("&#xBD80;&#xCC98;&#xB2D8;&#xC624;&#xC2E0;&#xB0A0;"),
    memorial: ko("&#xD604;&#xCDA9;&#xC77C;"),
    liberation: ko("&#xAD11;&#xBCF5;&#xC808;"),
    chuseok: ko("&#xCD94;&#xC11D;"),
    foundation: ko("&#xAC1C;&#xCC9C;&#xC808;"),
    hangul: ko("&#xD55C;&#xAE00;&#xB0A0;"),
    christmas: ko("&#xC131;&#xD0C4;&#xC808;")
  }
};

const yearlyHolidayMap = {
  2026: {
    "2026-02-16": words.holidays.seollal,
    "2026-02-17": words.holidays.seollal,
    "2026-02-18": words.holidays.seollal,
    "2026-05-24": words.holidays.buddha,
    "2026-09-24": words.holidays.chuseok,
    "2026-09-25": words.holidays.chuseok,
    "2026-09-26": words.holidays.chuseok,
    "2026-09-27": words.holidays.chuseok
  },
  2027: {
    "2027-02-07": words.holidays.seollal,
    "2027-02-08": words.holidays.seollal,
    "2027-02-09": words.holidays.seollal,
    "2027-05-13": words.holidays.buddha,
    "2027-09-14": words.holidays.chuseok,
    "2027-09-15": words.holidays.chuseok,
    "2027-09-16": words.holidays.chuseok
  }
};

const fixedHolidays = {
  "01-01": words.holidays.newYear,
  "03-01": words.holidays.marchFirst,
  "05-05": words.holidays.childrensDay,
  "06-06": words.holidays.memorial,
  "08-15": words.holidays.liberation,
  "10-03": words.holidays.foundation,
  "10-09": words.holidays.hangul,
  "12-25": words.holidays.christmas
};

const state = loadState();

const todayLabel = document.getElementById("todayLabel");
const progressPercent = document.getElementById("progressPercent");
const progressFill = document.getElementById("progressFill");
const studyForm = document.getElementById("studyForm");
const studyName = document.getElementById("studyName");
const studyList = document.getElementById("studyList");
const appLayout = document.querySelector(".app-layout");
const panelResizer = document.getElementById("panelResizer");
const calendarGrid = document.getElementById("calendarGrid");
const addScheduleButton = document.getElementById("addScheduleButton");
const scheduleModal = document.getElementById("scheduleModal");
const scheduleForm = document.getElementById("scheduleForm");
const scheduleId = document.getElementById("scheduleId");
const scheduleTitle = document.getElementById("scheduleTitle");
const scheduleDate = document.getElementById("scheduleDate");
const scheduleRepeat = document.getElementById("scheduleRepeat");
const closeModalButton = document.getElementById("closeModalButton");
const deleteScheduleButton = document.getElementById("deleteScheduleButton");
const scheduleActionModal = document.getElementById("scheduleActionModal");
const actionScheduleTitle = document.getElementById("actionScheduleTitle");
const actionEditButton = document.getElementById("actionEditButton");
const actionDeleteButton = document.getElementById("actionDeleteButton");
const actionCloseButton = document.getElementById("actionCloseButton");
let touchDrag = null;
let selectedActionSchedule = null;
let resizeStart = null;

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      return {
        studies: Array.isArray(parsed.studies) ? parsed.studies : words.defaultStudies,
        schedules: Array.isArray(parsed.schedules) ? parsed.schedules : [],
        done: parsed.done && typeof parsed.done === "object" ? parsed.done : {}
      };
    } catch (error) {
      console.warn(words.savedDataError, error);
    }
  }

  return {
    studies: words.defaultStudies,
    schedules: [],
    done: {}
  };
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function clampStudyPanelWidth(width) {
  const maxWidth = Math.min(430, Math.round(window.innerWidth * 0.32));
  return Math.max(180, Math.min(width, maxWidth));
}

function applyStudyPanelWidth(width) {
  const clampedWidth = clampStudyPanelWidth(width);
  document.documentElement.style.setProperty("--study-panel-width", `${clampedWidth}px`);
  return clampedWidth;
}

function loadStudyPanelWidth() {
  const savedWidth = Number(localStorage.getItem(PANEL_WIDTH_KEY));
  applyStudyPanelWidth(Number.isFinite(savedWidth) && savedWidth > 0 ? savedWidth : 240);
}

function startPanelResize(event) {
  if (window.matchMedia("(max-width: 900px)").matches) {
    return;
  }

  event.preventDefault();
  resizeStart = {
    pointerId: event.pointerId,
    startX: event.clientX,
    startWidth: document.querySelector(".study-panel").getBoundingClientRect().width
  };
  appLayout.classList.add("resizing");
  panelResizer.setPointerCapture(event.pointerId);
}

function movePanelResize(event) {
  if (!resizeStart || event.pointerId !== resizeStart.pointerId) {
    return;
  }

  const nextWidth = resizeStart.startWidth + event.clientX - resizeStart.startX;
  applyStudyPanelWidth(nextWidth);
}

function finishPanelResize(event) {
  if (!resizeStart || event.pointerId !== resizeStart.pointerId) {
    return;
  }

  const finalWidth = applyStudyPanelWidth(
    resizeStart.startWidth + event.clientX - resizeStart.startX
  );
  localStorage.setItem(PANEL_WIDTH_KEY, String(finalWidth));
  appLayout.classList.remove("resizing");
  resizeStart = null;
}

function makeId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDateKey(dateKey) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatKoreanDate(date) {
  return `${date.getMonth() + 1}${words.month}${date.getDate()}${words.day}`;
}

function getTodayKey() {
  return toDateKey(new Date());
}

function getHolidayName(dateKey) {
  const year = Number(dateKey.slice(0, 4));
  const monthDay = dateKey.slice(5);
  return yearlyHolidayMap[year]?.[dateKey] || fixedHolidays[monthDay] || "";
}

function isHolidayDate(date, holidayName) {
  return date.getDay() === 0 || Boolean(holidayName);
}

function getStartOfThisWeek() {
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  start.setDate(start.getDate() - start.getDay());
  return start;
}

function getTwoWeekDates() {
  const start = getStartOfThisWeek();
  const dates = [];

  for (let index = 0; index < 14; index += 1) {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    dates.push(date);
  }

  return dates;
}

function getSchedulesForDate(dateKey) {
  const target = parseDateKey(dateKey);
  const targetWeekday = target.getDay();

  return state.schedules.filter((schedule) => {
    if (schedule.repeatWeekly) {
      return schedule.weekday === targetWeekday && schedule.date <= dateKey;
    }

    return schedule.date === dateKey;
  });
}

function getDoneKey(schedule, dateKey) {
  return `${schedule.id}_${dateKey}`;
}

function isDone(schedule, dateKey) {
  return Boolean(state.done[getDoneKey(schedule, dateKey)]);
}

function render() {
  const today = new Date();
  todayLabel.textContent = `${words.todayIs}${formatKoreanDate(today)} ${words.days[today.getDay()]}${words.weekday}`;
  renderStudies();
  renderCalendar();
  updateProgress();
}

function renderStudies() {
  studyList.innerHTML = "";

  state.studies.forEach((name, index) => {
    const item = document.createElement("li");
    item.className = "study-item";

    const chip = document.createElement("div");
    chip.className = "study-chip";
    chip.textContent = name;
    chip.draggable = true;
    chip.addEventListener("dragstart", (event) => {
      event.dataTransfer.setData("text/plain", name);
      event.dataTransfer.effectAllowed = "copy";
    });
    chip.addEventListener("pointerdown", (event) => startTouchDrag(event, name));

    const deleteButton = document.createElement("button");
    deleteButton.className = "small-delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = words.deleteWord;
    deleteButton.setAttribute("aria-label", `${name} ${words.deleteWord}`);
    deleteButton.addEventListener("click", () => deleteStudy(index, name));

    item.append(chip, deleteButton);
    studyList.appendChild(item);
  });
}

function startTouchDrag(event, name) {
  if (event.pointerType === "mouse") {
    return;
  }

  event.preventDefault();
  const ghost = document.createElement("div");
  ghost.className = "drag-ghost";
  ghost.textContent = name;
  document.body.appendChild(ghost);

  touchDrag = {
    name,
    ghost,
    overCard: null
  };

  moveTouchGhost(event.clientX, event.clientY);
  event.currentTarget.setPointerCapture(event.pointerId);
  event.currentTarget.addEventListener("pointermove", moveTouchDrag);
  event.currentTarget.addEventListener("pointerup", finishTouchDrag, { once: true });
  event.currentTarget.addEventListener("pointercancel", cancelTouchDrag, { once: true });
}

function moveTouchDrag(event) {
  if (!touchDrag) {
    return;
  }

  event.preventDefault();
  moveTouchGhost(event.clientX, event.clientY);
  const card = document.elementFromPoint(event.clientX, event.clientY)?.closest(".day-card");

  if (touchDrag.overCard && touchDrag.overCard !== card) {
    touchDrag.overCard.classList.remove("drag-over");
  }

  if (card) {
    card.classList.add("drag-over");
  }

  touchDrag.overCard = card;
}

function moveTouchGhost(x, y) {
  if (!touchDrag) {
    return;
  }

  touchDrag.ghost.style.left = `${x + 14}px`;
  touchDrag.ghost.style.top = `${y + 14}px`;
}

function finishTouchDrag(event) {
  if (!touchDrag) {
    return;
  }

  const card = document.elementFromPoint(event.clientX, event.clientY)?.closest(".day-card");
  if (card?.dataset.date) {
    addSchedule({ title: touchDrag.name, date: card.dataset.date, repeatWeekly: false });
  }

  cancelTouchDrag(event);
}

function cancelTouchDrag(event) {
  if (!touchDrag) {
    return;
  }

  event.currentTarget.removeEventListener("pointermove", moveTouchDrag);
  if (touchDrag.overCard) {
    touchDrag.overCard.classList.remove("drag-over");
  }
  touchDrag.ghost.remove();
  touchDrag = null;
}

function renderCalendar() {
  calendarGrid.innerHTML = "";
  const todayKey = getTodayKey();

  getTwoWeekDates().forEach((date) => {
    const dateKey = toDateKey(date);
    const holidayName = getHolidayName(dateKey);
    const isHoliday = isHolidayDate(date, holidayName);
    const dayCard = document.createElement("article");
    dayCard.className = `day-card${dateKey === todayKey ? " today" : ""}${isHoliday ? " holiday" : ""}`;
    dayCard.dataset.date = dateKey;

    dayCard.addEventListener("dragover", (event) => {
      event.preventDefault();
      dayCard.classList.add("drag-over");
    });

    dayCard.addEventListener("dragleave", () => {
      dayCard.classList.remove("drag-over");
    });

    dayCard.addEventListener("drop", (event) => {
      event.preventDefault();
      dayCard.classList.remove("drag-over");
      const title = event.dataTransfer.getData("text/plain");
      if (title) {
        addSchedule({ title, date: dateKey, repeatWeekly: false });
      }
    });

    const header = document.createElement("div");
    header.className = "day-header";

    const dateText = document.createElement("span");
    dateText.className = "date-text";
    dateText.textContent = formatKoreanDate(date);

    const weekdayText = document.createElement("span");
    weekdayText.className = "weekday-text";
    weekdayText.textContent = `${words.days[date.getDay()]}${words.weekday}${dateKey === todayKey ? ` ${words.weeklyDot}${words.today}` : ""}`;

    header.append(dateText, weekdayText);
    if (holidayName) {
      const holidayText = document.createElement("span");
      holidayText.className = "holiday-name";
      holidayText.textContent = holidayName;
      header.appendChild(holidayText);
    }

    const list = document.createElement("div");
    list.className = "schedule-list";

    getSchedulesForDate(dateKey).forEach((schedule) => {
      list.appendChild(createScheduleCard(schedule, dateKey));
    });

    dayCard.append(header, list);
    calendarGrid.appendChild(dayCard);
  });
}

function createScheduleCard(schedule, dateKey) {
  const card = document.createElement("div");
  card.className = `schedule-card${isDone(schedule, dateKey) ? " done" : ""}`;
  card.style.backgroundColor = schedule.color || "#ffd6e0";

  const main = document.createElement("div");
  main.className = "schedule-main";

  const checkbox = document.createElement("input");
  checkbox.className = "done-check";
  checkbox.type = "checkbox";
  checkbox.checked = isDone(schedule, dateKey);
  checkbox.setAttribute("aria-label", `${schedule.title}${words.doneCheck}`);
  checkbox.addEventListener("click", (event) => {
    event.stopPropagation();
  });
  checkbox.addEventListener("change", () => {
    const doneKey = getDoneKey(schedule, dateKey);
    if (checkbox.checked) {
      state.done[doneKey] = true;
    } else {
      delete state.done[doneKey];
    }
    saveState();
    render();
  });

  const textBox = document.createElement("div");
  const title = document.createElement("div");
  title.className = "schedule-title";
  title.textContent = schedule.title;

  const meta = document.createElement("div");
  meta.className = "schedule-meta";
  meta.textContent = "";

  textBox.append(title, meta);
  main.append(checkbox, textBox);
  card.addEventListener("click", () => openScheduleActionModal(schedule, dateKey));
  card.append(main);
  return card;
}

function openScheduleActionModal(schedule, dateKey) {
  selectedActionSchedule = { schedule, dateKey };
  actionScheduleTitle.textContent = schedule.title;
  scheduleActionModal.classList.remove("hidden");
}

function closeScheduleActionModal() {
  scheduleActionModal.classList.add("hidden");
  selectedActionSchedule = null;
}

function updateProgress() {
  const todayKey = getTodayKey();
  const todaySchedules = getSchedulesForDate(todayKey);
  const total = todaySchedules.length;
  const completed = todaySchedules.filter((schedule) => isDone(schedule, todayKey)).length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  progressPercent.textContent = `${percent}%`;
  progressFill.style.width = `${percent}%`;
}

function addStudy(name) {
  const trimmed = name.trim();
  if (!trimmed) {
    alert(words.enterStudyName);
    return;
  }

  state.studies.push(trimmed);
  saveState();
  render();
}

function deleteStudy(index, name) {
  if (!confirm(`'${name}'${words.studyDeleteAsk}`)) {
    return;
  }

  state.studies.splice(index, 1);
  saveState();
  render();
}

function getSelectedScheduleColor() {
  return scheduleForm.querySelector("input[name='scheduleColor']:checked")?.value || "#ffd6e0";
}

function setSelectedScheduleColor(color) {
  const selected = scheduleForm.querySelector(`input[name='scheduleColor'][value='${color || "#ffd6e0"}']`);
  const fallback = scheduleForm.querySelector("input[name='scheduleColor']");
  (selected || fallback).checked = true;
}

function addSchedule({ title, date, repeatWeekly = false, color = "#ffd6e0" }) {
  const scheduleDateValue = parseDateKey(date);
  state.schedules.push({
    id: makeId("schedule"),
    title,
    date,
    color,
    repeatWeekly,
    weekday: scheduleDateValue.getDay()
  });
  saveState();
  render();
}

function updateSchedule() {
  const id = scheduleId.value;
  const date = scheduleDate.value;
  const selectedDate = parseDateKey(date);
  const existing = state.schedules.find((schedule) => schedule.id === id);
  const newData = {
    title: scheduleTitle.value.trim(),
    date,
    color: getSelectedScheduleColor(),
    repeatWeekly: scheduleRepeat.checked,
    weekday: selectedDate.getDay()
  };

  if (!newData.title) {
    alert(words.enterStudyName);
    return;
  }

  if (existing) {
    Object.assign(existing, newData);
  } else {
    state.schedules.push({
      id: makeId("schedule"),
      ...newData
    });
  }

  saveState();
  closeScheduleModal();
  render();
}

function deleteSchedule(id) {
  const schedule = state.schedules.find((item) => item.id === id);
  if (!schedule) {
    return;
  }

  if (!confirm(`'${schedule.title}'${words.scheduleDeleteAsk}`)) {
    return;
  }

  state.schedules = state.schedules.filter((item) => item.id !== id);
  Object.keys(state.done).forEach((doneKey) => {
    if (doneKey.startsWith(`${id}_`)) {
      delete state.done[doneKey];
    }
  });
  saveState();
  closeScheduleModal();
  render();
}

function openScheduleModal(schedule = null, dateKey = getTodayKey()) {
  closeScheduleActionModal();
  scheduleModal.classList.remove("hidden");

  if (schedule) {
    document.getElementById("modalTitle").textContent = words.editSchedule;
    scheduleId.value = schedule.id;
    scheduleTitle.value = schedule.title;
    scheduleDate.value = dateKey;
    setSelectedScheduleColor(schedule.color);
    scheduleRepeat.checked = Boolean(schedule.repeatWeekly);
    deleteScheduleButton.hidden = false;
  } else {
    document.getElementById("modalTitle").textContent = words.addSchedule;
    scheduleId.value = "";
    scheduleTitle.value = "";
    scheduleDate.value = dateKey;
    setSelectedScheduleColor("#ffd6e0");
    scheduleRepeat.checked = false;
    deleteScheduleButton.hidden = true;
  }

  scheduleTitle.focus();
}

function closeScheduleModal() {
  scheduleModal.classList.add("hidden");
}

studyForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addStudy(studyName.value);
  studyName.value = "";
  studyName.focus();
});

addScheduleButton.addEventListener("click", () => openScheduleModal());
closeModalButton.addEventListener("click", closeScheduleModal);

scheduleActionModal.addEventListener("click", (event) => {
  if (event.target === scheduleActionModal) {
    closeScheduleActionModal();
  }
});

actionCloseButton.addEventListener("click", closeScheduleActionModal);

actionEditButton.addEventListener("click", () => {
  if (selectedActionSchedule) {
    openScheduleModal(selectedActionSchedule.schedule, selectedActionSchedule.dateKey);
  }
});

actionDeleteButton.addEventListener("click", () => {
  if (selectedActionSchedule) {
    const scheduleIdToDelete = selectedActionSchedule.schedule.id;
    closeScheduleActionModal();
    deleteSchedule(scheduleIdToDelete);
  }
});

scheduleModal.addEventListener("click", (event) => {
  if (event.target === scheduleModal) {
    closeScheduleModal();
  }
});

scheduleForm.addEventListener("submit", (event) => {
  event.preventDefault();
  updateSchedule();
});

deleteScheduleButton.addEventListener("click", () => {
  if (scheduleId.value) {
    deleteSchedule(scheduleId.value);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeScheduleModal();
    closeScheduleActionModal();
  }
});

panelResizer.addEventListener("pointerdown", startPanelResize);
panelResizer.addEventListener("pointermove", movePanelResize);
panelResizer.addEventListener("pointerup", finishPanelResize);
panelResizer.addEventListener("pointercancel", finishPanelResize);

window.addEventListener("resize", () => {
  const currentWidth = Number(
    getComputedStyle(document.documentElement).getPropertyValue("--study-panel-width").replace("px", "")
  );
  const clampedWidth = applyStudyPanelWidth(currentWidth || 240);
  localStorage.setItem(PANEL_WIDTH_KEY, String(clampedWidth));
});

loadStudyPanelWidth();
render();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    const serviceWorkerUrl = new URL("service-worker.js", window.location.href);
    serviceWorkerUrl.searchParams.set("v", "20260712-8");
    let refreshing = false;

    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (refreshing) {
        return;
      }

      refreshing = true;
      window.location.reload();
    });

    navigator.serviceWorker.register(serviceWorkerUrl.href)
      .then((registration) => {
        registration.update();

        registration.addEventListener("updatefound", () => {
          const newWorker = registration.installing;
          if (!newWorker) {
            return;
          }

          newWorker.addEventListener("statechange", () => {
            if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
              newWorker.postMessage({ type: "SKIP_WAITING" });
            }
          });
        });

        if (registration.waiting) {
          registration.waiting.postMessage({ type: "SKIP_WAITING" });
        }
      })
      .catch((error) => {
        console.warn("Service worker registration failed.", error);
      });
  });
}
