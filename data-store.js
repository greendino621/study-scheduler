(function attachStudySchedulerData(root, factory) {
  const api = factory();

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }

  root.StudySchedulerData = api;
}(typeof globalThis !== "undefined" ? globalThis : this, function createStudySchedulerData() {
  "use strict";

  const CURRENT_VERSION = 3;
  const BACKUP_APP_ID = "elementary-study-scheduler";
  const BACKUP_VERSION = 1;
  const DEFAULT_COLOR = "#ffd6e0";
  const ALLOWED_COLORS = [
    DEFAULT_COLOR,
    "#fff2b8",
    "#d8f3dc",
    "#d7ecff",
    "#eadcff"
  ];
  let fallbackIdSequence = 0;

  const migrations = {
    1(data) {
      return {
        ...data,
        version: 2
      };
    },
    2(data) {
      return {
        ...data,
        version: 3,
        schedules: Array.isArray(data.schedules)
          ? data.schedules.map((schedule) => ({
            ...schedule,
            excludedDates: [],
            endDate: null
          }))
          : data.schedules
      };
    }
  };

  function isPlainObject(value) {
    return Boolean(value) && typeof value === "object" && !Array.isArray(value);
  }

  function isValidDateKey(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return false;
    }

    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year
      && date.getMonth() === month - 1
      && date.getDate() === day;
  }

  function getWeekday(dateKey) {
    const [year, month, day] = dateKey.split("-").map(Number);
    return new Date(year, month - 1, day).getDay();
  }

  function createDefaultState(defaultStudies = []) {
    return {
      version: CURRENT_VERSION,
      studies: validateStudies(defaultStudies, []),
      schedules: [],
      done: {}
    };
  }

  function sortSchedulesForDisplay(schedules, isCompleted) {
    const getCompleted = typeof isCompleted === "function"
      ? isCompleted
      : () => false;

    return schedules
      .map((schedule, index) => ({ schedule, index }))
      .sort((left, right) => {
        const completionOrder = Number(getCompleted(left.schedule)) - Number(getCompleted(right.schedule));
        if (completionOrder !== 0) {
          return completionOrder;
        }

        const repeatOrder = Number(Boolean(right.schedule.repeatWeekly))
          - Number(Boolean(left.schedule.repeatWeekly));
        return repeatOrder || left.index - right.index;
      })
      .map(({ schedule }) => schedule);
  }

  function validateStudies(value, defaultStudies = []) {
    const source = Array.isArray(value) ? value : defaultStudies;
    return source
      .filter((item) => typeof item === "string")
      .map((item) => item.trim().slice(0, 24))
      .filter(Boolean);
  }

  function createFallbackId() {
    fallbackIdSequence += 1;
    return `schedule-recovered-${Date.now()}-${fallbackIdSequence}`;
  }

  function validateSchedules(value, options = {}) {
    if (!Array.isArray(value)) {
      return [];
    }

    const defaultDate = isValidDateKey(options.todayKey)
      ? options.todayKey
      : "1970-01-01";
    const idFactory = typeof options.idFactory === "function"
      ? options.idFactory
      : createFallbackId;
    const usedIds = new Set();

    return value.reduce((validSchedules, item) => {
      if (!isPlainObject(item) || typeof item.title !== "string") {
        return validSchedules;
      }

      const title = item.title.trim().slice(0, 30);
      if (!title) {
        return validSchedules;
      }

      let id = typeof item.id === "string" ? item.id.trim().slice(0, 100) : "";
      if (!id || usedIds.has(id)) {
        id = idFactory();
      }
      usedIds.add(id);

      const date = isValidDateKey(item.date) ? item.date : defaultDate;
      const repeatWeekly = item.repeatWeekly === true;
      const excludedDates = repeatWeekly && Array.isArray(item.excludedDates)
        ? [...new Set(item.excludedDates.filter(isValidDateKey))]
        : [];
      const endDate = repeatWeekly && isValidDateKey(item.endDate)
        ? item.endDate
        : null;
      validSchedules.push({
        id,
        title,
        date,
        color: ALLOWED_COLORS.includes(item.color) ? item.color : DEFAULT_COLOR,
        repeatWeekly,
        weekday: getWeekday(date),
        excludedDates,
        endDate
      });
      return validSchedules;
    }, []);
  }

  function validateDone(value, schedules) {
    if (!isPlainObject(value)) {
      return {};
    }

    const scheduleIds = new Set(schedules.map((schedule) => schedule.id));
    return Object.entries(value).reduce((validDone, [key, completed]) => {
      const separatorIndex = key.length - 11;
      const scheduleId = key.slice(0, separatorIndex);
      const dateKey = key.slice(-10);
      const hasExpectedSeparator = separatorIndex > 0 && key[separatorIndex] === "_";

      if (completed === true
        && hasExpectedSeparator
        && scheduleIds.has(scheduleId)
        && isValidDateKey(dateKey)) {
        validDone[key] = true;
      }

      return validDone;
    }, {});
  }

  function migrateState(value) {
    const original = isPlainObject(value) ? value : {};
    const sourceVersion = Number.isInteger(original.version) && original.version >= 1
      ? original.version
      : 1;
    let migratedData = { ...original };
    let workingVersion = sourceVersion;

    while (workingVersion < CURRENT_VERSION) {
      const migrate = migrations[workingVersion];
      if (!migrate) {
        break;
      }
      migratedData = migrate(migratedData);
      workingVersion += 1;
    }

    return {
      data: migratedData,
      sourceVersion,
      migrated: sourceVersion < CURRENT_VERSION
    };
  }

  function validateState(value, options = {}) {
    const source = isPlainObject(value) ? value : {};
    const studies = validateStudies(source.studies, options.defaultStudies || []);
    const schedules = validateSchedules(source.schedules, options);

    return {
      version: CURRENT_VERSION,
      studies,
      schedules,
      done: validateDone(source.done, schedules)
    };
  }

  function safeRead(storage, key) {
    try {
      return { ok: true, value: storage.getItem(key), error: null };
    } catch (error) {
      return { ok: false, value: null, error };
    }
  }

  function safeWrite(storage, key, value) {
    try {
      storage.setItem(key, value);
      return { ok: true, error: null };
    } catch (error) {
      return { ok: false, error };
    }
  }

  function loadState(options) {
    const fallback = createDefaultState(options.defaultStudies);
    const readResult = safeRead(options.storage, options.key);

    if (!readResult.ok) {
      options.onError?.(readResult.error, "read");
      return { state: fallback, sourceVersion: null, migrated: false, repaired: true };
    }

    if (!readResult.value) {
      return { state: fallback, sourceVersion: null, migrated: false, repaired: false };
    }

    let parsed;
    try {
      parsed = JSON.parse(readResult.value);
    } catch (error) {
      options.onError?.(error, "parse");
      return { state: fallback, sourceVersion: null, migrated: false, repaired: true };
    }

    const migrationResult = migrateState(parsed);
    const state = validateState(migrationResult.data, options);
    const repaired = JSON.stringify(state) !== JSON.stringify(migrationResult.data);

    return {
      state,
      sourceVersion: migrationResult.sourceVersion,
      migrated: migrationResult.migrated,
      repaired
    };
  }

  function saveState(options) {
    const state = validateState(options.state, options);
    let serialized;

    try {
      serialized = JSON.stringify(state);
    } catch (error) {
      options.onError?.(error, "serialize");
      return { ok: false, state, error };
    }

    const writeResult = safeWrite(options.storage, options.key, serialized);
    if (!writeResult.ok) {
      options.onError?.(writeResult.error, "write");
    }

    return { ok: writeResult.ok, state, error: writeResult.error };
  }

  function isValidBackupState(value) {
    if (!isPlainObject(value)
      || (value.version !== undefined
        && (!Number.isInteger(value.version) || value.version < 1 || value.version > CURRENT_VERSION))
      || !Array.isArray(value.studies)
      || !Array.isArray(value.schedules)
      || !isPlainObject(value.done)) {
      return false;
    }

    const studiesValid = value.studies.every((study) => (
      typeof study === "string"
      && study === study.trim()
      && study.length > 0
      && study.length <= 24
    ));
    if (!studiesValid) {
      return false;
    }

    const ids = new Set();
    const schedulesValid = value.schedules.every((schedule) => {
      if (!isPlainObject(schedule)
        || typeof schedule.id !== "string"
        || !schedule.id.trim()
        || schedule.id.length > 100
        || ids.has(schedule.id)
        || typeof schedule.title !== "string"
        || schedule.title !== schedule.title.trim()
        || !schedule.title
        || schedule.title.length > 30
        || !isValidDateKey(schedule.date)
        || !ALLOWED_COLORS.includes(schedule.color)
        || typeof schedule.repeatWeekly !== "boolean"
        || !Number.isInteger(schedule.weekday)
        || schedule.weekday !== getWeekday(schedule.date)) {
        return false;
      }

      if (schedule.excludedDates !== undefined
        && (!Array.isArray(schedule.excludedDates)
          || schedule.excludedDates.some((dateKey) => !isValidDateKey(dateKey)))) {
        return false;
      }

      if (schedule.endDate !== undefined
        && schedule.endDate !== null
        && !isValidDateKey(schedule.endDate)) {
        return false;
      }

      ids.add(schedule.id);
      return true;
    });
    if (!schedulesValid) {
      return false;
    }

    const validDone = validateDone(value.done, value.schedules);
    return Object.values(value.done).every((completed) => completed === true)
      && Object.keys(validDone).length === Object.keys(value.done).length;
  }

  function createBackup(state, settings = {}, options = {}) {
    const validatedState = validateState(state, options);
    const panelWidth = Number(settings.studyPanelWidth);

    return {
      app: BACKUP_APP_ID,
      backupVersion: BACKUP_VERSION,
      exportedAt: options.exportedAt || new Date().toISOString(),
      data: validatedState,
      settings: {
        studyPanelWidth: Number.isFinite(panelWidth) ? panelWidth : 240
      }
    };
  }

  function parseBackupText(text, options = {}) {
    let backup;
    try {
      backup = JSON.parse(text);
    } catch (error) {
      return { ok: false, errorCode: "invalid-json", error };
    }

    if (!isPlainObject(backup)
      || backup.app !== BACKUP_APP_ID
      || backup.backupVersion !== BACKUP_VERSION
      || typeof backup.exportedAt !== "string"
      || Number.isNaN(Date.parse(backup.exportedAt))
      || !isValidBackupState(backup.data)
      || !isPlainObject(backup.settings)
      || !Number.isFinite(backup.settings.studyPanelWidth)
      || backup.settings.studyPanelWidth < 180
      || backup.settings.studyPanelWidth > 430) {
      return { ok: false, errorCode: "invalid-backup", error: null };
    }

    const migrationResult = migrateState(backup.data);
    return {
      ok: true,
      state: validateState(migrationResult.data, options),
      settings: {
        studyPanelWidth: backup.settings.studyPanelWidth
      },
      sourceVersion: migrationResult.sourceVersion
    };
  }

  return {
    CURRENT_VERSION,
    BACKUP_APP_ID,
    BACKUP_VERSION,
    DEFAULT_COLOR,
    ALLOWED_COLORS,
    migrations,
    isValidDateKey,
    createDefaultState,
    sortSchedulesForDisplay,
    validateStudies,
    validateSchedules,
    validateDone,
    validateState,
    migrateState,
    safeRead,
    safeWrite,
    loadState,
    saveState,
    isValidBackupState,
    createBackup,
    parseBackupText
  };
}));
