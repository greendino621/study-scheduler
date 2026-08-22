const assert = require("node:assert/strict");
const dataStore = require("../data-store.js");

const defaultStudies = ["Milk Monday", "Milk Tuesday"];
const todayKey = "2026-07-21";

function createStorage(initialValue = null) {
  let value = initialValue;
  return {
    getItem() {
      return value;
    },
    setItem(_key, nextValue) {
      value = nextValue;
    },
    readStoredValue() {
      return value;
    }
  };
}

assert.equal(dataStore.CURRENT_VERSION, 3);
assert.equal(dataStore.isValidDateKey("2024-02-29"), true);
assert.equal(dataStore.isValidDateKey("2025-02-29"), false);
assert.equal(dataStore.isValidDateKey("2026-13-01"), false);

const displaySchedules = [
  { id: "done-once", repeatWeekly: false },
  { id: "todo-once", repeatWeekly: false },
  { id: "done-repeat", repeatWeekly: true },
  { id: "todo-repeat-first", repeatWeekly: true },
  { id: "todo-repeat-second", repeatWeekly: true }
];
const completedScheduleIds = new Set(["done-once", "done-repeat"]);
const sortedDisplaySchedules = dataStore.sortSchedulesForDisplay(
  displaySchedules,
  (schedule) => completedScheduleIds.has(schedule.id)
);
assert.deepEqual(sortedDisplaySchedules.map((schedule) => schedule.id), [
  "todo-repeat-first",
  "todo-repeat-second",
  "todo-once",
  "done-repeat",
  "done-once"
]);
assert.deepEqual(displaySchedules.map((schedule) => schedule.id), [
  "done-once",
  "todo-once",
  "done-repeat",
  "todo-repeat-first",
  "todo-repeat-second"
]);
assert.equal(sortedDisplaySchedules[0], displaySchedules[3]);
assert.deepEqual(
  dataStore.sortSchedulesForDisplay(displaySchedules).map((schedule) => schedule.id),
  ["done-repeat", "todo-repeat-first", "todo-repeat-second", "done-once", "todo-once"]
);

const legacyStorage = createStorage(JSON.stringify({
  studies: ["  Science  ", "", 12],
  schedules: [
    {
      id: "legacy-schedule",
      title: "  Math  ",
      date: "2026-02-30",
      color: "#000000",
      repeatWeekly: true,
      weekday: 0
    },
    { id: "missing-title", date: todayKey }
  ],
  done: {
    "legacy-schedule_2026-07-21": true,
    "legacy-schedule_2026-02-30": true,
    "legacy-schedule_2026-07-22": false,
    "unknown_2026-07-21": true
  }
}));

const legacyResult = dataStore.loadState({
  storage: legacyStorage,
  key: "test",
  defaultStudies,
  todayKey
});

assert.equal(legacyResult.migrated, true);
assert.equal(legacyResult.repaired, true);
assert.equal(legacyResult.sourceVersion, 1);
assert.deepEqual(legacyResult.state.studies, ["Science"]);
assert.equal(legacyResult.state.version, 3);
assert.equal(legacyResult.state.schedules.length, 1);
assert.deepEqual(legacyResult.state.schedules[0], {
  id: "legacy-schedule",
  title: "Math",
  date: todayKey,
  color: dataStore.DEFAULT_COLOR,
  repeatWeekly: true,
  weekday: 2,
  excludedDates: [],
  endDate: null
});
assert.deepEqual(legacyResult.state.done, {
  "legacy-schedule_2026-07-21": true
});

let malformedErrorType = null;
const malformedResult = dataStore.loadState({
  storage: createStorage("{not-json"),
  key: "test",
  defaultStudies,
  todayKey,
  onError(_error, type) {
    malformedErrorType = type;
  }
});
assert.equal(malformedErrorType, "parse");
assert.deepEqual(malformedResult.state, dataStore.createDefaultState(defaultStudies));

let readErrorType = null;
const readFailure = dataStore.loadState({
  storage: {
    getItem() {
      throw new Error("blocked");
    }
  },
  key: "test",
  defaultStudies,
  todayKey,
  onError(_error, type) {
    readErrorType = type;
  }
});
assert.equal(readErrorType, "read");
assert.deepEqual(readFailure.state, dataStore.createDefaultState(defaultStudies));

const writableStorage = createStorage();
const saveResult = dataStore.saveState({
  storage: writableStorage,
  key: "test",
  state: legacyResult.state,
  defaultStudies,
  todayKey
});
assert.equal(saveResult.ok, true);
assert.equal(JSON.parse(writableStorage.readStoredValue()).version, 3);

const versionTwoResult = dataStore.loadState({
  storage: createStorage(JSON.stringify({
    version: 2,
    studies: [],
    schedules: [{
      id: "version-two-repeat",
      title: "Korean",
      date: todayKey,
      color: dataStore.DEFAULT_COLOR,
      repeatWeekly: true,
      weekday: 2
    }],
    done: {}
  })),
  key: "test",
  defaultStudies,
  todayKey
});
assert.equal(versionTwoResult.sourceVersion, 2);
assert.equal(versionTwoResult.migrated, true);
assert.deepEqual(versionTwoResult.state.schedules[0].excludedDates, []);
assert.equal(versionTwoResult.state.schedules[0].endDate, null);

let writeErrorType = null;
const failedSave = dataStore.saveState({
  storage: {
    setItem() {
      throw new Error("quota exceeded");
    }
  },
  key: "test",
  state: legacyResult.state,
  defaultStudies,
  todayKey,
  onError(_error, type) {
    writeErrorType = type;
  }
});
assert.equal(failedSave.ok, false);
assert.equal(writeErrorType, "write");

const backup = dataStore.createBackup(legacyResult.state, {
  studyPanelWidth: 260
}, {
  defaultStudies,
  todayKey,
  exportedAt: "2026-07-21T00:00:00.000Z"
});
assert.equal(backup.app, dataStore.BACKUP_APP_ID);
assert.equal(backup.backupVersion, 1);
assert.equal(backup.exportedAt, "2026-07-21T00:00:00.000Z");
assert.equal(backup.data.version, 3);

const parsedBackup = dataStore.parseBackupText(JSON.stringify(backup), {
  defaultStudies,
  todayKey
});
assert.equal(parsedBackup.ok, true);
assert.deepEqual(parsedBackup.state, legacyResult.state);
assert.equal(parsedBackup.settings.studyPanelWidth, 260);
assert.equal(dataStore.parseBackupText("{broken", { defaultStudies, todayKey }).ok, false);

function changedBackup(change) {
  const copy = JSON.parse(JSON.stringify(backup));
  change(copy);
  return JSON.stringify(copy);
}

assert.equal(dataStore.parseBackupText(changedBackup((copy) => {
  copy.app = "another-app";
}), { defaultStudies, todayKey }).ok, false);
assert.equal(dataStore.parseBackupText(changedBackup((copy) => {
  copy.data.schedules[0].date = "2026-02-30";
}), { defaultStudies, todayKey }).ok, false);
assert.equal(dataStore.parseBackupText(changedBackup((copy) => {
  copy.data.schedules[0].color = "#000000";
}), { defaultStudies, todayKey }).ok, false);
assert.equal(dataStore.parseBackupText(changedBackup((copy) => {
  copy.data.done["unknown_2026-07-21"] = true;
}), { defaultStudies, todayKey }).ok, false);
assert.equal(dataStore.parseBackupText(changedBackup((copy) => {
  copy.settings.studyPanelWidth = 999;
}), { defaultStudies, todayKey }).ok, false);

const versionTwoBackup = JSON.parse(JSON.stringify(backup));
versionTwoBackup.data = {
  version: 2,
  studies: [],
  schedules: [{
    id: "version-two-repeat",
    title: "Korean",
    date: todayKey,
    color: dataStore.DEFAULT_COLOR,
    repeatWeekly: true,
    weekday: 2
  }],
  done: {}
};
const parsedVersionTwoBackup = dataStore.parseBackupText(JSON.stringify(versionTwoBackup), {
  defaultStudies,
  todayKey
});
assert.equal(parsedVersionTwoBackup.ok, true);
assert.equal(parsedVersionTwoBackup.sourceVersion, 2);
assert.equal(parsedVersionTwoBackup.state.version, 3);

console.log("data-store tests: 44 assertions passed");
