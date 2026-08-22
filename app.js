const STORAGE_KEY = "elementary-study-scheduler-v1";
const PANEL_WIDTH_KEY = "elementary-study-panel-width-v1";
const CALENDAR_START_KEY = "elementary-study-calendar-start-v1";
const APP_VERSION = "20260822-23";
const textDecoder = document.createElement("textarea");
let storageReadWarningShown = false;
let storageWriteWarningShown = false;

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
  completed: ko("&#50756;&#47308;"),
  notCompleted: ko("&#48120;&#50756;&#47308;"),
  holidayStatus: "\uACF5\uD734\uC77C",
  openScheduleMenu: "\uC77C\uC815 \uBA54\uB274 \uC5F4\uAE30",
  panelWidthChanged: "\uACF5\uBD80\uBAA9\uB85D \uB108\uBE44",
  historySummary: ko("&#50724;&#45720;&#44620;&#51648;"),
  historyCount: ko("&#44060; &#51473;"),
  historyDoneCount: ko("&#44060; &#50756;&#47308;"),
  checkMark: ko("&#10003;"),
  enterStudyName: ko("&#44277;&#48512; &#xC774;&#xB984;&#xC744; &#xC785;&#xB825;&#xD574; &#xC8FC;&#xC138;&#xC694;."),
  savedDataError: "\uC800\uC7A5\uB41C \uB370\uC774\uD130\uB97C \uC77D\uC9C0 \uBABB\uD574 \uC548\uC804\uD55C \uAE30\uBCF8 \uD654\uBA74\uC73C\uB85C \uC5F4\uC5C8\uC2B5\uB2C8\uB2E4.",
  saveDataError: "\uBCC0\uACBD \uB0B4\uC6A9\uC744 \uC800\uC7A5\uD558\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4. \uBE0C\uB77C\uC6B0\uC800 \uC800\uC7A5 \uACF5\uAC04\uACFC \uC124\uC815\uC744 \uD655\uC778\uD574 \uC8FC\uC138\uC694.",
  backupExported: "\uBC31\uC5C5 \uD30C\uC77C\uC744 \uB9CC\uB4E4\uC5C8\uC2B5\uB2C8\uB2E4.",
  backupImported: "\uBC31\uC5C5 \uD30C\uC77C\uC744 \uAC00\uC838\uC654\uC2B5\uB2C8\uB2E4.",
  invalidBackup: "\uBC31\uC5C5 \uD30C\uC77C\uC774 \uC190\uC0C1\uB418\uC5C8\uAC70\uB098 \uC774 \uC571\uC5D0\uC11C \uB9CC\uB4E0 \uD30C\uC77C\uC774 \uC544\uB2D9\uB2C8\uB2E4. \uAE30\uC874 \uB370\uC774\uD130\uB294 \uBC14\uB00C\uC9C0 \uC54A\uC558\uC2B5\uB2C8\uB2E4.",
  backupReadError: "\uD30C\uC77C\uC744 \uC77D\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4. \uAE30\uC874 \uB370\uC774\uD130\uB294 \uBC14\uB00C\uC9C0 \uC54A\uC558\uC2B5\uB2C8\uB2E4.",
  overwriteBackupAsk: "\uD604\uC7AC \uACF5\uBD80\uBAA9\uB85D, \uC77C\uC815, \uC644\uB8CC \uAE30\uB85D\uC744 \uBC31\uC5C5 \uD30C\uC77C\uB85C \uBC14\uAFC0\uAE4C\uC694? \uAE30\uC874 \uB370\uC774\uD130\uB294 \uB36E\uC5B4\uC368\uC9D1\uB2C8\uB2E4.",
  resetDataAsk: "\uBAA8\uB4E0 \uACF5\uBD80\uBAA9\uB85D, \uC77C\uC815, \uC644\uB8CC \uAE30\uB85D\uC744 \uCD08\uAE30\uD654\uD560\uAE4C\uC694?",
  resetDataAgainAsk: "\uC815\uB9D0 \uCD08\uAE30\uD654\uD560\uAE4C\uC694? \uC774 \uC791\uC5C5\uC740 \uB418\uB3CC\uB9B4 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.",
  dataReset: "\uBAA8\uB4E0 \uB370\uC774\uD130\uB97C \uCD08\uAE30\uD654\uD588\uC2B5\uB2C8\uB2E4.",
  repeatEditScopeTitle: "\uBC18\uBCF5 \uC77C\uC815 \uC218\uC815 \uBC94\uC704",
  repeatDeleteScopeTitle: "\uBC18\uBCF5 \uC77C\uC815 \uC0AD\uC81C \uBC94\uC704",
  repeatStartDate: "\uBC18\uBCF5 \uC2DC\uC791\uC77C",
  selectedDate: "\uC120\uD0DD\uD55C \uB0A0\uC9DC",
  repeatEditDescription: "\uC9C0\uB09C \uC644\uB8CC \uAE30\uB85D\uC740 \uADF8\uB300\uB85C \uB0A8\uC544\uC694.",
  repeatDeleteDescription: "\uC774 \uB0A0\uC9DC\uBD80\uD130\uC758 \uC77C\uC815\uB9CC \uC815\uB9AC\uD574\uC694.",
  editThisOccurrence: "\uC774\uBC88 \uC77C\uC815\uB9CC",
  editFutureOccurrences: "\uC774 \uC77C\uC815\uBD80\uD130 \uC55E\uC73C\uB85C",
  deleteThisOccurrence: "\uC774\uBC88 \uC77C\uC815\uB9CC \uC0AD\uC81C",
  stopFutureOccurrences: "\uC774 \uC77C\uC815\uBD80\uD130 \uBC18\uBCF5 \uC911\uC9C0",
  occurrenceDateLabel: "\uC774 \uC77C\uC815 \uB0A0\uC9DC",
  futureStartDateLabel: "\uC0C8 \uBC18\uBCF5 \uC2DC\uC791\uC77C",
  dateLabel: "\uB0A0\uC9DC",
  futureDateTooEarly: "\uC0C8 \uBC18\uBCF5 \uC2DC\uC791\uC77C\uC740 \uC120\uD0DD\uD55C \uB0A0\uC9DC\uBCF4\uB2E4 \uBE60\uB97C \uC218 \uC5C6\uC5B4\uC694.",
  occurrenceDeleteAsk: "\uC774 \uB0A0\uC9DC\uC758 \uC77C\uC815\uACFC \uC644\uB8CC \uAE30\uB85D\uC744 \uC0AD\uC81C\uD560\uAE4C\uC694?",
  futureStopAsk: "\uC774 \uB0A0\uC9DC\uBD80\uD130 \uBC18\uBCF5\uC744 \uBA48\uCD9C\uAE4C\uC694? \uC774\uD6C4 \uC644\uB8CC \uAE30\uB85D\uC740 \uC0AD\uC81C\uB418\uACE0, \uC9C0\uB09C \uAE30\uB85D\uC740 \uB0A8\uC544\uC694.",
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

const loadResult = loadState();
const state = loadResult.state;
let viewedWeekStartKey = toDateKey(getStartOfThisWeek());

const todayLabel = document.getElementById("todayLabel");
const currentViewButton = document.getElementById("currentViewButton");
const historyViewButton = document.getElementById("historyViewButton");
const currentView = document.getElementById("currentView");
const historyView = document.getElementById("historyView");
const historyCalendarGrid = document.getElementById("historyCalendarGrid");
const historySummary = document.getElementById("historySummary");
const progressPercent = document.getElementById("progressPercent");
const progressFill = document.getElementById("progressFill");
const progressTrack = document.getElementById("progressTrack");
const studyForm = document.getElementById("studyForm");
const studyName = document.getElementById("studyName");
const studyList = document.getElementById("studyList");
const appLayout = document.querySelector(".app-layout");
const panelResizer = document.getElementById("panelResizer");
const panelResizeStatus = document.getElementById("panelResizeStatus");
const calendarGrid = document.getElementById("calendarGrid");
const calendarRangeLabel = document.getElementById("calendarRangeLabel");
const previousWeekButton = document.getElementById("previousWeekButton");
const todayWeekButton = document.getElementById("todayWeekButton");
const nextWeekButton = document.getElementById("nextWeekButton");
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
const repeatScopeModal = document.getElementById("repeatScopeModal");
const repeatScopeTitle = document.getElementById("repeatScopeTitle");
const repeatScopeScheduleTitle = document.getElementById("repeatScopeScheduleTitle");
const repeatScopeDates = document.getElementById("repeatScopeDates");
const repeatScopeDescription = document.getElementById("repeatScopeDescription");
const scopeThisButton = document.getElementById("scopeThisButton");
const scopeFutureButton = document.getElementById("scopeFutureButton");
const scopeCancelButton = document.getElementById("scopeCancelButton");
const dataManagerButton = document.getElementById("dataManagerButton");
const dataManagerModal = document.getElementById("dataManagerModal");
const closeDataManagerButton = document.getElementById("closeDataManagerButton");
const cancelDataManagerButton = document.getElementById("cancelDataManagerButton");
const exportDataButton = document.getElementById("exportDataButton");
const importDataButton = document.getElementById("importDataButton");
const resetDataButton = document.getElementById("resetDataButton");
const importDataFile = document.getElementById("importDataFile");
const dataManagerStatus = document.getElementById("dataManagerStatus");
const networkStatusBadge = document.getElementById("networkStatusBadge");
const networkStatusMessage = document.getElementById("networkStatusMessage");
const installStatusMessage = document.getElementById("installStatusMessage");
const installAppButton = document.getElementById("installAppButton");
const updateNotice = document.getElementById("updateNotice");
const updateStatusMessage = document.getElementById("updateStatusMessage");
const applyUpdateButton = document.getElementById("applyUpdateButton");
const scheduleDateLabel = document.getElementById("scheduleDateLabel");
const scheduleRepeatRow = document.getElementById("scheduleRepeatRow");
let touchDrag = null;
let selectedActionSchedule = null;
let repeatScopeContext = null;
let scheduleEditContext = null;
let resizeStart = null;
let deferredInstallPrompt = null;
let pendingServiceWorker = null;
let serviceWorkerRegistration = null;
let installStatusText = "앱 설치 가능 여부를 확인하고 있어요.";
let installAvailabilityTimer = null;
let refreshingForUpdate = false;
let networkIsOnline = navigator.onLine;
let activeModal = null;
const modalReturnFocus = new WeakMap();

function loadState() {
  const storage = getLocalStorage("read");
  if (!storage) {
    return {
      state: StudySchedulerData.createDefaultState(words.defaultStudies),
      sourceVersion: null,
      migrated: false,
      repaired: true
    };
  }

  return StudySchedulerData.loadState({
    storage,
    key: STORAGE_KEY,
    defaultStudies: words.defaultStudies,
    todayKey: getTodayKey(),
    onError: notifyStorageReadError
  });
}

function persistState(nextState) {
  const storage = getLocalStorage("write");
  if (!storage) {
    return { ok: false, error: null };
  }

  return StudySchedulerData.saveState({
    storage,
    key: STORAGE_KEY,
    state: nextState,
    defaultStudies: words.defaultStudies,
    todayKey: getTodayKey(),
    onError: notifyStorageWriteError
  });
}

function saveState() {
  return persistState(state).ok;
}

function getLocalStorage(mode) {
  try {
    return window.localStorage;
  } catch (error) {
    if (mode === "write") {
      notifyStorageWriteError(error);
    } else {
      notifyStorageReadError(error);
    }
    return null;
  }
}

function notifyStorageReadError(error) {
  console.warn(words.savedDataError, error);
  if (storageReadWarningShown) {
    return;
  }

  storageReadWarningShown = true;
  window.setTimeout(() => alert(words.savedDataError), 0);
}

function notifyStorageWriteError(error) {
  console.warn(words.saveDataError, error);
  if (storageWriteWarningShown) {
    return;
  }

  storageWriteWarningShown = true;
  alert(words.saveDataError);
}

function savePanelWidth(width) {
  const storage = getLocalStorage("write");
  if (!storage) {
    return false;
  }

  const result = StudySchedulerData.safeWrite(storage, PANEL_WIDTH_KEY, String(width));
  if (!result.ok) {
    notifyStorageWriteError(result.error);
  }
  return result.ok;
}

function saveCalendarStart() {
  const storage = getLocalStorage("write");
  if (!storage) {
    return false;
  }

  const result = StudySchedulerData.safeWrite(storage, CALENDAR_START_KEY, viewedWeekStartKey);
  if (!result.ok) {
    notifyStorageWriteError(result.error);
  }
  return result.ok;
}

function loadCalendarStart() {
  const storage = getLocalStorage("read");
  const currentWeekStart = toDateKey(getStartOfThisWeek());
  if (!storage) {
    viewedWeekStartKey = currentWeekStart;
    return;
  }

  const result = StudySchedulerData.safeRead(storage, CALENDAR_START_KEY);
  if (!result.ok) {
    notifyStorageReadError(result.error);
    viewedWeekStartKey = currentWeekStart;
    return;
  }

  viewedWeekStartKey = normalizeWeekStartKey(result.value) || currentWeekStart;
  if (result.value && result.value !== viewedWeekStartKey) {
    saveCalendarStart();
  }
}

function clampStudyPanelWidth(width) {
  const maxWidth = Math.max(180, Math.min(430, Math.round(window.innerWidth * 0.32)));
  return Math.max(180, Math.min(width, maxWidth));
}

function applyStudyPanelWidth(width) {
  const clampedWidth = clampStudyPanelWidth(width);
  document.documentElement.style.setProperty("--study-panel-width", `${clampedWidth}px`);
  panelResizer.setAttribute("aria-valuemax", String(clampStudyPanelWidth(430)));
  panelResizer.setAttribute("aria-valuenow", String(Math.round(clampedWidth)));
  panelResizer.setAttribute("aria-valuetext", `${Math.round(clampedWidth)}px`);
  return clampedWidth;
}

function resizePanelWithKeyboard(event) {
  const supportedKeys = ["ArrowLeft", "ArrowRight", "Home", "End"];
  if (!supportedKeys.includes(event.key) || window.matchMedia("(max-width: 900px)").matches) {
    return;
  }

  event.preventDefault();
  const currentWidth = getCurrentPanelWidth();
  const step = event.shiftKey ? 30 : 10;
  let nextWidth = currentWidth;
  if (event.key === "ArrowLeft") {
    nextWidth -= step;
  } else if (event.key === "ArrowRight") {
    nextWidth += step;
  } else if (event.key === "Home") {
    nextWidth = 180;
  } else if (event.key === "End") {
    nextWidth = 430;
  }

  const appliedWidth = applyStudyPanelWidth(nextWidth);
  savePanelWidth(appliedWidth);
  panelResizeStatus.textContent = `${words.panelWidthChanged} ${Math.round(appliedWidth)}px`;
}

function loadStudyPanelWidth() {
  const storage = getLocalStorage("read");
  if (!storage) {
    applyStudyPanelWidth(240);
    return;
  }

  const result = StudySchedulerData.safeRead(storage, PANEL_WIDTH_KEY);
  if (!result.ok) {
    notifyStorageReadError(result.error);
  }
  const savedWidth = Number(result.value);
  applyStudyPanelWidth(Number.isFinite(savedWidth) && savedWidth > 0 ? savedWidth : 240);
}

function getCurrentPanelWidth() {
  const value = Number(
    getComputedStyle(document.documentElement).getPropertyValue("--study-panel-width").replace("px", "")
  );
  return clampStudyPanelWidth(Number.isFinite(value) && value > 0 ? value : 240);
}

function replaceState(nextState) {
  state.version = nextState.version;
  state.studies = nextState.studies;
  state.schedules = nextState.schedules;
  state.done = nextState.done;
}

function getModalFocusableElements(modal) {
  return [...modal.querySelectorAll(
    "button:not([disabled]), input:not([disabled]):not([type='hidden']), select:not([disabled]), textarea:not([disabled]), [href], [tabindex]:not([tabindex='-1'])"
  )].filter((element) => !element.hidden
    && !element.closest("[hidden]")
    && !element.closest(".hidden")
    && !element.classList.contains("visually-hidden"));
}

function openAccessibleModal(modal, initialFocus, returnFocus = document.activeElement) {
  modalReturnFocus.set(modal, returnFocus instanceof HTMLElement ? returnFocus : null);
  modal.classList.remove("hidden");
  activeModal = modal;
  const focusTarget = initialFocus || getModalFocusableElements(modal)[0] || modal;
  focusTarget.focus();
}

function restoreModalFocus(modal) {
  const returnFocus = modalReturnFocus.get(modal);
  if (returnFocus instanceof HTMLElement && returnFocus.isConnected && !returnFocus.closest("[hidden]")) {
    returnFocus.focus();
  } else {
    addScheduleButton.focus();
  }
  modalReturnFocus.delete(modal);
}

function closeAccessibleModal(modal, restoreFocus = true) {
  if (modal.classList.contains("hidden")) {
    return;
  }

  modal.classList.add("hidden");
  if (activeModal === modal) {
    activeModal = null;
  }
  if (restoreFocus) {
    restoreModalFocus(modal);
  } else {
    modalReturnFocus.delete(modal);
  }
}

function getModalReturnFocus(modal) {
  return modalReturnFocus.get(modal) || addScheduleButton;
}

function openDataManagerModal() {
  dataManagerStatus.textContent = "";
  openAccessibleModal(dataManagerModal, exportDataButton);
}

function closeDataManagerModal() {
  closeAccessibleModal(dataManagerModal);
}

function exportBackup() {
  const backup = StudySchedulerData.createBackup(state, {
    studyPanelWidth: getCurrentPanelWidth()
  }, {
    defaultStudies: words.defaultStudies,
    todayKey: getTodayKey()
  });
  const file = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  const fileUrl = URL.createObjectURL(file);
  link.href = fileUrl;
  link.download = `study-scheduler-backup-${getTodayKey()}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(fileUrl), 1000);
  dataManagerStatus.textContent = words.backupExported;
}

async function importBackupFile(file) {
  if (!file) {
    return;
  }

  let parsedBackup;
  try {
    parsedBackup = StudySchedulerData.parseBackupText(await file.text(), {
      defaultStudies: words.defaultStudies,
      todayKey: getTodayKey()
    });
  } catch (error) {
    console.warn(words.backupReadError, error);
    dataManagerStatus.textContent = words.backupReadError;
    alert(words.backupReadError);
    return;
  }

  if (!parsedBackup.ok) {
    dataManagerStatus.textContent = words.invalidBackup;
    alert(words.invalidBackup);
    return;
  }

  if (!confirm(words.overwriteBackupAsk)) {
    return;
  }

  const saveResult = persistState(parsedBackup.state);
  if (!saveResult.ok) {
    return;
  }

  replaceState(parsedBackup.state);
  const panelWidth = applyStudyPanelWidth(parsedBackup.settings.studyPanelWidth);
  savePanelWidth(panelWidth);
  render();
  dataManagerStatus.textContent = words.backupImported;
}

function resetAllData() {
  if (!confirm(words.resetDataAsk) || !confirm(words.resetDataAgainAsk)) {
    return;
  }

  const resetState = StudySchedulerData.createDefaultState(words.defaultStudies);
  const saveResult = persistState(resetState);
  if (!saveResult.ok) {
    return;
  }

  replaceState(resetState);
  const panelWidth = applyStudyPanelWidth(240);
  savePanelWidth(panelWidth);
  setViewedWeekStart(toDateKey(getStartOfThisWeek()));
  render();
  dataManagerStatus.textContent = words.dataReset;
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
  savePanelWidth(finalWidth);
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

function formatCalendarRangeDate(date) {
  return `${date.getFullYear()}. ${date.getMonth() + 1}. ${date.getDate()}.`;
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

function getStartOfWeek(date) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  start.setDate(start.getDate() - start.getDay());
  return start;
}

function getStartOfThisWeek() {
  return getStartOfWeek(new Date());
}

function normalizeWeekStartKey(dateKey) {
  if (!StudySchedulerData.isValidDateKey(dateKey)) {
    return null;
  }
  return toDateKey(getStartOfWeek(parseDateKey(dateKey)));
}

function getTwoWeekDates() {
  const start = parseDateKey(viewedWeekStartKey);
  const dates = [];

  for (let index = 0; index < 14; index += 1) {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    dates.push(date);
  }

  return dates;
}

function isDateInViewedRange(dateKey) {
  return StudySchedulerData.isValidDateKey(dateKey)
    && dateKey >= viewedWeekStartKey
    && dateKey <= addDaysToDateKey(viewedWeekStartKey, 13);
}

function setViewedWeekStart(dateKey) {
  const normalized = normalizeWeekStartKey(dateKey);
  if (!normalized) {
    return false;
  }
  viewedWeekStartKey = normalized;
  saveCalendarStart();
  return true;
}

function moveCalendarByWeeks(weeks) {
  setViewedWeekStart(addDaysToDateKey(viewedWeekStartKey, weeks * 7));
  renderCalendar();
}

function returnCalendarToToday() {
  setViewedWeekStart(toDateKey(getStartOfThisWeek()));
  renderCalendar();
}

function getDefaultScheduleDate() {
  const todayKey = getTodayKey();
  return isDateInViewedRange(todayKey) ? todayKey : viewedWeekStartKey;
}

function showDateIfOutsideViewedRange(dateKey) {
  if (!isDateInViewedRange(dateKey)) {
    setViewedWeekStart(dateKey);
  }
}

function addDaysToDateKey(dateKey, days) {
  const date = parseDateKey(dateKey);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

function getHistoryDates() {
  const thisWeekStart = getStartOfThisWeek();
  const start = new Date(thisWeekStart);
  start.setDate(start.getDate() - 21);
  const dates = [];

  for (let index = 0; index < 28; index += 1) {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    dates.push(date);
  }

  return dates;
}

function getSchedulesForDate(dateKey) {
  const target = parseDateKey(dateKey);
  const targetWeekday = target.getDay();

  const schedules = state.schedules.filter((schedule) => {
    if (isDone(schedule, dateKey)) {
      return true;
    }

    if (schedule.repeatWeekly) {
      const isExcluded = schedule.excludedDates?.includes(dateKey);
      const isAfterEnd = schedule.endDate && dateKey > schedule.endDate;
      return schedule.weekday === targetWeekday
        && schedule.date <= dateKey
        && !isExcluded
        && !isAfterEnd;
    }

    return schedule.date === dateKey;
  });

  return StudySchedulerData.sortSchedulesForDisplay(
    schedules,
    (schedule) => isDone(schedule, dateKey)
  );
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
  renderHistoryCalendar();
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
  const dates = getTwoWeekDates();
  const firstDate = dates[0];
  const lastDate = dates[dates.length - 1];
  const rangeText = `${formatCalendarRangeDate(firstDate)} - ${formatCalendarRangeDate(lastDate)}`;
  calendarRangeLabel.textContent = rangeText;
  calendarGrid.setAttribute("aria-label", `${rangeText} 2\uC8FC \uC77C\uC815\uD45C`);
  todayWeekButton.setAttribute("aria-pressed", String(viewedWeekStartKey === toDateKey(getStartOfThisWeek())));

  dates.forEach((date) => {
    const dateKey = toDateKey(date);
    const holidayName = getHolidayName(dateKey);
    const isHoliday = isHolidayDate(date, holidayName);
    const schedules = getSchedulesForDate(dateKey);
    const dayCard = document.createElement("article");
    dayCard.className = `day-card${dateKey === todayKey ? " today" : ""}${isHoliday ? " holiday" : ""}`;
    dayCard.dataset.date = dateKey;
    dayCard.setAttribute("aria-label", `${formatKoreanDate(date)} ${words.days[date.getDay()]}${words.weekday}${holidayName ? `, ${words.holidayStatus} ${holidayName}` : ""}`);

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

    const header = createDayHeader(date, dateKey, todayKey, holidayName, schedules);

    const list = document.createElement("div");
    list.className = "schedule-list";

    schedules.forEach((schedule) => {
      list.appendChild(createScheduleCard(schedule, dateKey));
    });

    dayCard.append(header, list);
    calendarGrid.appendChild(dayCard);
  });
}

function renderHistoryCalendar() {
  historyCalendarGrid.innerHTML = "";
  const todayKey = getTodayKey();
  let totalThroughToday = 0;
  let completedThroughToday = 0;

  getHistoryDates().forEach((date) => {
    const dateKey = toDateKey(date);
    const holidayName = getHolidayName(dateKey);
    const isHoliday = isHolidayDate(date, holidayName);
    const schedules = getSchedulesForDate(dateKey);
    const dayCard = document.createElement("article");
    dayCard.className = `day-card${dateKey === todayKey ? " today" : ""}${isHoliday ? " holiday" : ""}`;
    dayCard.dataset.date = dateKey;
    dayCard.setAttribute("aria-label", `${formatKoreanDate(date)} ${words.days[date.getDay()]}${words.weekday}${holidayName ? `, ${words.holidayStatus} ${holidayName}` : ""}`);

    const header = createDayHeader(date, dateKey, todayKey, holidayName, schedules);

    const list = document.createElement("div");
    list.className = "schedule-list";
    schedules.forEach((schedule) => {
      list.appendChild(createHistoryScheduleCard(schedule, dateKey));
    });

    if (dateKey <= todayKey) {
      totalThroughToday += schedules.length;
      completedThroughToday += schedules.filter((schedule) => isDone(schedule, dateKey)).length;
    }

    dayCard.append(header, list);
    historyCalendarGrid.appendChild(dayCard);
  });

  historySummary.textContent = `${words.historySummary} ${totalThroughToday}${words.historyCount} ${completedThroughToday}${words.historyDoneCount}`;
}

function createDayHeader(date, dateKey, todayKey, holidayName, schedules) {
  const header = document.createElement("div");
  header.className = "day-header";

  const headingRow = document.createElement("div");
  headingRow.className = "day-heading-row";

  const dateGroup = document.createElement("div");
  dateGroup.className = "day-date-group";

  const dateText = document.createElement("span");
  dateText.className = "date-text";
  dateText.textContent = formatKoreanDate(date);

  const weekdayText = document.createElement("span");
  weekdayText.className = "weekday-text";
  weekdayText.textContent = `${words.days[date.getDay()]}${words.weekday}${dateKey === todayKey ? ` ${words.weeklyDot}${words.today}` : ""}`;

  const completedCount = schedules.filter((schedule) => isDone(schedule, dateKey)).length;
  const countText = document.createElement("span");
  countText.className = "day-schedule-count";
  countText.textContent = `${completedCount}/${schedules.length}`;
  countText.setAttribute("aria-label", `완료한 공부 ${completedCount}개, 전체 공부 ${schedules.length}개`);
  if (schedules.length > 0 && completedCount === schedules.length) {
    countText.classList.add("all-completed");
  }

  dateGroup.append(dateText, weekdayText);
  headingRow.append(dateGroup, countText);
  header.appendChild(headingRow);

  if (holidayName) {
    const holidayText = document.createElement("span");
    holidayText.className = "holiday-name";
    holidayText.textContent = `${words.holidayStatus}${words.weeklyDot}${holidayName}`;
    header.appendChild(holidayText);
  }

  return header;
}

function createHistoryScheduleCard(schedule, dateKey) {
  const done = isDone(schedule, dateKey);
  const card = document.createElement("div");
  card.className = `schedule-card history-schedule-card${done ? " done" : ""}`;
  card.style.backgroundColor = schedule.color || "#ffd6e0";
  card.setAttribute("aria-label", `${schedule.title} ${done ? words.completed : words.notCompleted}`);

  const main = document.createElement("div");
  main.className = "schedule-main history-schedule-main";

  const status = document.createElement("span");
  status.className = "history-status";
  status.textContent = done ? words.checkMark : "";
  status.setAttribute("aria-hidden", "true");

  const title = document.createElement("div");
  title.className = "schedule-title";
  title.textContent = schedule.title;

  main.append(status, title);
  card.appendChild(main);
  return card;
}

function selectView(viewName) {
  const showHistory = viewName === "history";
  currentView.classList.toggle("hidden", showHistory);
  historyView.classList.toggle("hidden", !showHistory);
  currentView.hidden = showHistory;
  historyView.hidden = !showHistory;
  currentViewButton.classList.toggle("active", !showHistory);
  historyViewButton.classList.toggle("active", showHistory);
  currentViewButton.setAttribute("aria-selected", String(!showHistory));
  historyViewButton.setAttribute("aria-selected", String(showHistory));
  currentViewButton.tabIndex = showHistory ? -1 : 0;
  historyViewButton.tabIndex = showHistory ? 0 : -1;

  if (showHistory) {
    renderHistoryCalendar();
  }
}

function createScheduleCard(schedule, dateKey) {
  const done = isDone(schedule, dateKey);
  const card = document.createElement("div");
  card.className = `schedule-card${done ? " done" : ""}`;
  card.style.backgroundColor = schedule.color || "#ffd6e0";

  const main = document.createElement("div");
  main.className = "schedule-main interactive-schedule-main";

  const doneControl = document.createElement("label");
  doneControl.className = "done-control";

  const checkbox = document.createElement("input");
  checkbox.className = "done-check";
  checkbox.type = "checkbox";
  checkbox.checked = done;
  checkbox.setAttribute("aria-label", `${schedule.title}${words.doneCheck}, ${done ? words.completed : words.notCompleted}`);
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

  doneControl.appendChild(checkbox);

  const openButton = document.createElement("button");
  openButton.className = "schedule-open-button";
  openButton.type = "button";
  openButton.setAttribute("aria-label", `${schedule.title} ${words.openScheduleMenu}, ${done ? words.completed : words.notCompleted}`);

  const title = document.createElement("div");
  title.className = "schedule-title";
  title.textContent = schedule.title;

  openButton.appendChild(title);
  main.append(doneControl, openButton);
  card.addEventListener("click", (event) => {
    if (!event.target.closest(".done-control")) {
      openScheduleActionModal(schedule, dateKey);
    }
  });
  card.append(main);
  return card;
}

function openScheduleActionModal(schedule, dateKey) {
  selectedActionSchedule = { schedule, dateKey };
  actionScheduleTitle.textContent = schedule.title;
  openAccessibleModal(scheduleActionModal, actionEditButton);
}

function closeScheduleActionModal(restoreFocus = true) {
  closeAccessibleModal(scheduleActionModal, restoreFocus);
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
  progressTrack.setAttribute("aria-valuenow", String(percent));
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
    weekday: scheduleDateValue.getDay(),
    excludedDates: [],
    endDate: null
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
    if (scheduleEditContext?.scope === "occurrence") {
      editSingleOccurrence(existing, scheduleEditContext.occurrenceDate, newData);
    } else if (scheduleEditContext?.scope === "future") {
      if (!editFutureOccurrences(existing, scheduleEditContext.occurrenceDate, newData)) {
        return;
      }
    } else {
      Object.assign(existing, newData);
    }
  } else {
    state.schedules.push({
      id: makeId("schedule"),
      ...newData,
      excludedDates: [],
      endDate: null
    });
  }

  saveState();
  showDateIfOutsideViewedRange(newData.date);
  render();
  closeScheduleModal();
}

function editSingleOccurrence(schedule, occurrenceDate, newData) {
  const newId = makeId("schedule");
  const wasDone = isDone(schedule, occurrenceDate);
  schedule.excludedDates = [...new Set([
    ...(schedule.excludedDates || []),
    occurrenceDate
  ])];

  state.schedules.push({
    id: newId,
    ...newData,
    repeatWeekly: false,
    weekday: parseDateKey(newData.date).getDay(),
    excludedDates: [],
    endDate: null
  });

  delete state.done[getDoneKey(schedule, occurrenceDate)];
  if (wasDone) {
    state.done[`${newId}_${newData.date}`] = true;
  }
}

function editFutureOccurrences(schedule, occurrenceDate, newData) {
  if (newData.date < occurrenceDate) {
    alert(words.futureDateTooEarly);
    return false;
  }

  const futureExcludedDates = (schedule.excludedDates || [])
    .filter((dateKey) => dateKey >= occurrenceDate);
  const previousEndDate = schedule.endDate || null;

  if (occurrenceDate <= schedule.date) {
    Object.assign(schedule, newData, {
      excludedDates: newData.repeatWeekly ? futureExcludedDates : [],
      endDate: newData.repeatWeekly ? previousEndDate : null
    });
    return true;
  }

  const newId = makeId("schedule");
  schedule.endDate = addDaysToDateKey(occurrenceDate, -1);
  schedule.excludedDates = (schedule.excludedDates || [])
    .filter((dateKey) => dateKey < occurrenceDate);

  state.schedules.push({
    id: newId,
    ...newData,
    excludedDates: newData.repeatWeekly ? futureExcludedDates : [],
    endDate: newData.repeatWeekly ? previousEndDate : null
  });

  moveDoneRecords(schedule.id, newId, occurrenceDate, newData.date);
  return true;
}

function moveDoneRecords(fromId, toId, occurrenceDate, changedOccurrenceDate) {
  const prefix = `${fromId}_`;
  Object.keys(state.done).forEach((doneKey) => {
    if (!doneKey.startsWith(prefix)) {
      return;
    }

    const dateKey = doneKey.slice(prefix.length);
    if (!StudySchedulerData.isValidDateKey(dateKey) || dateKey < occurrenceDate) {
      return;
    }

    const targetDate = dateKey === occurrenceDate ? changedOccurrenceDate : dateKey;
    state.done[`${toId}_${targetDate}`] = true;
    delete state.done[doneKey];
  });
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
  render();
  if (!scheduleModal.classList.contains("hidden")) {
    closeScheduleModal();
  } else {
    addScheduleButton.focus();
  }
}

function openRepeatScopeModal(schedule, occurrenceDate, action, returnFocus = document.activeElement) {
  repeatScopeContext = { schedule, occurrenceDate, action };
  repeatScopeTitle.textContent = action === "edit"
    ? words.repeatEditScopeTitle
    : words.repeatDeleteScopeTitle;
  repeatScopeScheduleTitle.textContent = schedule.title;
  repeatScopeDates.textContent = `${words.repeatStartDate}: ${formatKoreanDate(parseDateKey(schedule.date))} ${words.weeklyDot}${words.selectedDate}: ${formatKoreanDate(parseDateKey(occurrenceDate))}`;
  repeatScopeDescription.textContent = action === "edit"
    ? words.repeatEditDescription
    : words.repeatDeleteDescription;
  scopeThisButton.textContent = action === "edit"
    ? words.editThisOccurrence
    : words.deleteThisOccurrence;
  scopeFutureButton.textContent = action === "edit"
    ? words.editFutureOccurrences
    : words.stopFutureOccurrences;
  openAccessibleModal(repeatScopeModal, scopeThisButton, returnFocus);
}

function closeRepeatScopeModal(restoreFocus = true) {
  closeAccessibleModal(repeatScopeModal, restoreFocus);
  repeatScopeContext = null;
}

function deleteRecurringOccurrence(schedule, occurrenceDate) {
  if (!confirm(`'${schedule.title}' ${words.occurrenceDeleteAsk}`)) {
    return;
  }

  schedule.excludedDates = [...new Set([
    ...(schedule.excludedDates || []),
    occurrenceDate
  ])];
  delete state.done[getDoneKey(schedule, occurrenceDate)];
  saveState();
  render();
  addScheduleButton.focus();
}

function stopRecurringFrom(schedule, occurrenceDate) {
  if (!confirm(`'${schedule.title}' ${words.futureStopAsk}`)) {
    return;
  }

  schedule.endDate = addDaysToDateKey(occurrenceDate, -1);
  schedule.excludedDates = (schedule.excludedDates || [])
    .filter((dateKey) => dateKey < occurrenceDate);

  const prefix = `${schedule.id}_`;
  Object.keys(state.done).forEach((doneKey) => {
    if (doneKey.startsWith(prefix) && doneKey.slice(prefix.length) >= occurrenceDate) {
      delete state.done[doneKey];
    }
  });
  saveState();
  render();
  addScheduleButton.focus();
}

function openScheduleModal(schedule = null, dateKey = getTodayKey(), context = null, returnFocus = document.activeElement) {
  scheduleEditContext = context;
  scheduleDateLabel.textContent = words.dateLabel;
  scheduleDate.removeAttribute("min");
  scheduleRepeat.disabled = false;
  scheduleRepeatRow.classList.remove("hidden");

  if (schedule) {
    document.getElementById("modalTitle").textContent = words.editSchedule;
    scheduleId.value = schedule.id;
    scheduleTitle.value = schedule.title;
    setSelectedScheduleColor(schedule.color);

    if (context?.scope === "occurrence") {
      scheduleDateLabel.textContent = words.occurrenceDateLabel;
      scheduleDate.value = context.occurrenceDate;
      scheduleRepeat.checked = false;
      scheduleRepeat.disabled = true;
      scheduleRepeatRow.classList.add("hidden");
      deleteScheduleButton.hidden = true;
    } else if (context?.scope === "future") {
      scheduleDateLabel.textContent = words.futureStartDateLabel;
      scheduleDate.value = context.occurrenceDate;
      scheduleDate.min = context.occurrenceDate;
      scheduleRepeat.checked = Boolean(schedule.repeatWeekly);
      deleteScheduleButton.hidden = true;
    } else {
      scheduleDate.value = dateKey;
      scheduleRepeat.checked = Boolean(schedule.repeatWeekly);
      deleteScheduleButton.hidden = false;
    }
  } else {
    document.getElementById("modalTitle").textContent = words.addSchedule;
    scheduleId.value = "";
    scheduleTitle.value = "";
    scheduleDate.value = dateKey;
    setSelectedScheduleColor("#ffd6e0");
    scheduleRepeat.checked = false;
    deleteScheduleButton.hidden = true;
  }

  openAccessibleModal(scheduleModal, scheduleTitle, returnFocus);
}

function closeScheduleModal(restoreFocus = true) {
  closeAccessibleModal(scheduleModal, restoreFocus);
  scheduleEditContext = null;
  scheduleDateLabel.textContent = words.dateLabel;
  scheduleDate.removeAttribute("min");
  scheduleRepeat.disabled = false;
  scheduleRepeatRow.classList.remove("hidden");
}

function handleViewTabKeydown(event) {
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
    return;
  }

  event.preventDefault();
  const showHistory = event.key === "ArrowRight" || event.key === "End";
  selectView(showHistory ? "history" : "current");
  (showHistory ? historyViewButton : currentViewButton).focus();
}

function trapModalFocus(event) {
  if (!activeModal || event.key !== "Tab") {
    return;
  }

  const focusable = getModalFocusableElements(activeModal);
  if (focusable.length === 0) {
    event.preventDefault();
    activeModal.focus();
    return;
  }

  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (!activeModal.contains(document.activeElement)) {
    event.preventDefault();
    first.focus();
  } else if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

function closeActiveModal() {
  if (activeModal === scheduleModal) {
    closeScheduleModal();
  } else if (activeModal === scheduleActionModal) {
    closeScheduleActionModal();
  } else if (activeModal === repeatScopeModal) {
    closeRepeatScopeModal();
  } else if (activeModal === dataManagerModal) {
    closeDataManagerModal();
  }
}

studyForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addStudy(studyName.value);
  studyName.value = "";
  studyName.focus();
});

currentViewButton.addEventListener("click", () => selectView("current"));
historyViewButton.addEventListener("click", () => selectView("history"));
currentViewButton.addEventListener("keydown", handleViewTabKeydown);
historyViewButton.addEventListener("keydown", handleViewTabKeydown);
dataManagerButton.addEventListener("click", openDataManagerModal);
closeDataManagerButton.addEventListener("click", closeDataManagerModal);
cancelDataManagerButton.addEventListener("click", closeDataManagerModal);
exportDataButton.addEventListener("click", exportBackup);
importDataButton.addEventListener("click", () => importDataFile.click());
resetDataButton.addEventListener("click", resetAllData);
importDataFile.addEventListener("change", async () => {
  try {
    await importBackupFile(importDataFile.files[0]);
  } finally {
    importDataFile.value = "";
  }
});

dataManagerModal.addEventListener("click", (event) => {
  if (event.target === dataManagerModal) {
    closeDataManagerModal();
  }
});

previousWeekButton.addEventListener("click", () => moveCalendarByWeeks(-1));
todayWeekButton.addEventListener("click", returnCalendarToToday);
nextWeekButton.addEventListener("click", () => moveCalendarByWeeks(1));
addScheduleButton.addEventListener("click", () => openScheduleModal(null, getDefaultScheduleDate()));
closeModalButton.addEventListener("click", closeScheduleModal);

scheduleActionModal.addEventListener("click", (event) => {
  if (event.target === scheduleActionModal) {
    closeScheduleActionModal();
  }
});

actionCloseButton.addEventListener("click", closeScheduleActionModal);

actionEditButton.addEventListener("click", () => {
  if (selectedActionSchedule) {
    const selection = selectedActionSchedule;
    const returnFocus = getModalReturnFocus(scheduleActionModal);
    closeScheduleActionModal(false);
    if (selection.schedule.repeatWeekly) {
      openRepeatScopeModal(selection.schedule, selection.dateKey, "edit", returnFocus);
    } else {
      openScheduleModal(selection.schedule, selection.dateKey, null, returnFocus);
    }
  }
});

actionDeleteButton.addEventListener("click", () => {
  if (selectedActionSchedule) {
    const selection = selectedActionSchedule;
    if (selection.schedule.repeatWeekly) {
      const returnFocus = getModalReturnFocus(scheduleActionModal);
      closeScheduleActionModal(false);
      openRepeatScopeModal(selection.schedule, selection.dateKey, "delete", returnFocus);
    } else {
      closeScheduleActionModal();
      deleteSchedule(selection.schedule.id);
    }
  }
});

repeatScopeModal.addEventListener("click", (event) => {
  if (event.target === repeatScopeModal) {
    closeRepeatScopeModal();
  }
});

scopeCancelButton.addEventListener("click", closeRepeatScopeModal);

scopeThisButton.addEventListener("click", () => {
  if (!repeatScopeContext) {
    return;
  }

  const context = repeatScopeContext;
  const returnFocus = getModalReturnFocus(repeatScopeModal);
  if (context.action === "edit") {
    closeRepeatScopeModal(false);
    openScheduleModal(context.schedule, context.occurrenceDate, {
      scope: "occurrence",
      occurrenceDate: context.occurrenceDate
    }, returnFocus);
  } else {
    closeRepeatScopeModal();
    deleteRecurringOccurrence(context.schedule, context.occurrenceDate);
  }
});

scopeFutureButton.addEventListener("click", () => {
  if (!repeatScopeContext) {
    return;
  }

  const context = repeatScopeContext;
  const returnFocus = getModalReturnFocus(repeatScopeModal);
  if (context.action === "edit") {
    closeRepeatScopeModal(false);
    openScheduleModal(context.schedule, context.occurrenceDate, {
      scope: "future",
      occurrenceDate: context.occurrenceDate
    }, returnFocus);
  } else {
    closeRepeatScopeModal();
    stopRecurringFrom(context.schedule, context.occurrenceDate);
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
  trapModalFocus(event);
  if (event.key === "Escape" && activeModal) {
    event.preventDefault();
    closeActiveModal();
  }
});

document.addEventListener("focusin", (event) => {
  if (activeModal && !activeModal.contains(event.target)) {
    const focusTarget = getModalFocusableElements(activeModal)[0] || activeModal;
    focusTarget.focus();
  }
});

panelResizer.addEventListener("pointerdown", startPanelResize);
panelResizer.addEventListener("pointermove", movePanelResize);
panelResizer.addEventListener("pointerup", finishPanelResize);
panelResizer.addEventListener("pointercancel", finishPanelResize);
panelResizer.addEventListener("keydown", resizePanelWithKeyboard);

window.addEventListener("resize", () => {
  const currentWidth = Number(
    getComputedStyle(document.documentElement).getPropertyValue("--study-panel-width").replace("px", "")
  );
  const clampedWidth = applyStudyPanelWidth(currentWidth || 240);
  savePanelWidth(clampedWidth);
});

function isRunningAsInstalledApp() {
  return window.matchMedia("(display-mode: standalone)").matches
    || window.matchMedia("(display-mode: fullscreen)").matches
    || window.navigator.standalone === true;
}

function renderInstallStatus() {
  if (isRunningAsInstalledApp()) {
    installStatusMessage.textContent = "홈 화면 앱으로 실행 중이에요.";
    installAppButton.classList.add("hidden");
    installAppButton.disabled = false;
    return;
  }

  installStatusMessage.textContent = networkIsOnline
    ? installStatusText
    : "설치 가능 여부와 새 버전 확인은 인터넷 연결 후 할 수 있어요.";
  installAppButton.disabled = !networkIsOnline;
}

function setInstallStatus(message) {
  installStatusText = message;
  renderInstallStatus();
}

function renderNetworkStatus(isOnline = navigator.onLine) {
  networkIsOnline = isOnline;
  networkStatusBadge.textContent = isOnline ? "온라인" : "오프라인";
  networkStatusBadge.dataset.state = isOnline ? "online" : "offline";
  networkStatusMessage.textContent = isOnline
    ? "인터넷에 연결되어 있어요. 새 버전을 확인할 수 있어요."
    : "저장된 일정은 사용할 수 있어요. 설치, 업데이트와 인터넷 파일은 연결 후 다시 시도해 주세요.";
  renderInstallStatus();
}

function showUpdateNotice(worker) {
  pendingServiceWorker = worker;
  updateStatusMessage.textContent = "새 버전이 준비되었어요. 업데이트하면 화면을 다시 열어요.";
  applyUpdateButton.disabled = false;
  applyUpdateButton.textContent = "지금 업데이트";
  updateNotice.classList.remove("hidden");
}

function getServiceWorkerVersion(worker) {
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    const timeoutId = window.setTimeout(() => resolve(null), 1500);

    channel.port1.onmessage = (event) => {
      window.clearTimeout(timeoutId);
      resolve(event.data?.version || null);
    };
    worker.postMessage({ type: "GET_VERSION" }, [channel.port2]);
  });
}

async function handleWaitingWorker(worker) {
  const workerVersion = await getServiceWorkerVersion(worker);
  if (workerVersion === APP_VERSION) {
    worker.postMessage({ type: "SKIP_WAITING" });
    return;
  }

  showUpdateNotice(worker);
}

function watchInstallingWorker(worker) {
  if (!worker) {
    return;
  }

  worker.addEventListener("statechange", () => {
    if (worker.state === "installed" && navigator.serviceWorker.controller) {
      handleWaitingWorker(worker);
    }
  });
}

function explainInstallAvailabilityLater() {
  window.clearTimeout(installAvailabilityTimer);
  installAvailabilityTimer = window.setTimeout(() => {
    if (!deferredInstallPrompt && !isRunningAsInstalledApp()) {
      setInstallStatus("설치 버튼이 보이지 않으면 Chrome 메뉴의 '앱 설치'를 확인해 주세요.");
    }
  }, 2500);
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  window.clearTimeout(installAvailabilityTimer);
  installAppButton.classList.remove("hidden");
  setInstallStatus("이 기기에 공부 스케줄러를 설치할 수 있어요.");
});

window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  installAppButton.classList.add("hidden");
  setInstallStatus("공부 스케줄러를 홈 화면에 설치했어요.");
});

installAppButton.addEventListener("click", async () => {
  if (!deferredInstallPrompt) {
    setInstallStatus("Chrome 메뉴의 '앱 설치'를 확인해 주세요.");
    return;
  }

  const promptEvent = deferredInstallPrompt;
  deferredInstallPrompt = null;
  installAppButton.classList.add("hidden");
  await promptEvent.prompt();
  const choice = await promptEvent.userChoice;
  setInstallStatus(choice.outcome === "accepted"
    ? "설치를 시작했어요. 잠시 기다려 주세요."
    : "설치를 취소했어요. 페이지를 다시 열면 다시 확인할 수 있어요.");
});

applyUpdateButton.addEventListener("click", () => {
  if (!pendingServiceWorker) {
    updateNotice.classList.add("hidden");
    return;
  }

  applyUpdateButton.disabled = true;
  applyUpdateButton.textContent = "업데이트 중";
  updateStatusMessage.textContent = "새 버전을 적용하고 있어요. 잠시만 기다려 주세요.";
  pendingServiceWorker.postMessage({ type: "SKIP_WAITING" });
});

window.addEventListener("online", () => {
  renderNetworkStatus(true);
  serviceWorkerRegistration?.update().catch((error) => {
    console.warn("Service worker update check failed.", error);
  });
});

window.addEventListener("offline", () => renderNetworkStatus(false));

loadCalendarStart();
loadStudyPanelWidth();
render();
renderNetworkStatus();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (refreshingForUpdate) {
      return;
    }

    refreshingForUpdate = true;
    window.location.reload();
  });

  window.addEventListener("load", () => {
    const serviceWorkerUrl = new URL("service-worker.js", window.location.href);
    serviceWorkerUrl.searchParams.set("v", APP_VERSION);

    navigator.serviceWorker.register(serviceWorkerUrl.href, { updateViaCache: "none" })
      .then((registration) => {
        serviceWorkerRegistration = registration;
        explainInstallAvailabilityLater();

        registration.update().catch((error) => {
          console.warn("Service worker update check failed.", error);
        });

        registration.addEventListener("updatefound", () => {
          watchInstallingWorker(registration.installing);
        });

        if (registration.waiting) {
          handleWaitingWorker(registration.waiting);
        }
      })
      .catch((error) => {
        console.warn("Service worker registration failed.", error);
        setInstallStatus(networkIsOnline
          ? "앱 설치 준비에 실패했어요. 페이지를 새로고침해 주세요."
          : "오프라인이라 설치와 업데이트를 확인하지 못했어요.");
      });
  });
} else {
  setInstallStatus("이 브라우저에서는 앱 설치 기능을 사용할 수 없어요.");
}
