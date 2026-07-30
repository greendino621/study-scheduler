const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const source = fs.readFileSync(path.join(__dirname, "..", "service-worker.js"), "utf8");
const handlers = {};
let cachedShell = null;
const deletedCaches = [];

const context = {
  URL,
  Set,
  Promise,
  Response,
  JSON,
  fetch: async () => {
    throw new Error("offline");
  },
  caches: {
    open: async () => ({
      addAll: async (items) => {
        cachedShell = items;
      }
    }),
    keys: async () => ["study-scheduler-cache-old", "study-scheduler-cache-20260721-20"],
    delete: async (name) => {
      deletedCaches.push(name);
      return true;
    },
    match: async () => undefined
  },
  self: {
    location: { href: "https://example.com/study/service-worker.js?v=20260721-20", origin: "https://example.com" },
    clients: { claim: async () => undefined },
    addEventListener: (type, handler) => {
      handlers[type] = handler;
    },
    skipWaiting: async () => undefined
  }
};

vm.runInNewContext(source, context, { filename: "service-worker.js" });

async function dispatchWaitable(type, event = {}) {
  let pending = null;
  handlers[type]({
    ...event,
    waitUntil(promise) {
      pending = promise;
    }
  });
  await pending;
}

(async () => {
  await dispatchWaitable("install");
  assert.equal(cachedShell.length, 7, "앱 셸은 필요한 파일 7개만 캐시해야 합니다.");
  assert.equal(new Set(cachedShell).size, cachedShell.length, "캐시 목록에 중복 경로가 없어야 합니다.");
  assert.ok(cachedShell.slice(1).every((item) => item.includes("v=20260721-20")), "앱 파일 버전이 모두 같아야 합니다.");

  await dispatchWaitable("activate");
  assert.deepEqual(deletedCaches, ["study-scheduler-cache-old"], "현재 버전을 제외한 이전 캐시만 삭제해야 합니다.");

  const textRequest = new Request("https://example.com/study/not-cached.txt", {
    headers: { Accept: "text/plain" }
  });
  const textResponse = await context.networkFirst(textRequest);
  assert.equal(textResponse.status, 503);
  assert.equal(textResponse.headers.get("X-Study-Scheduler-Offline"), "true");
  assert.match(await textResponse.text(), /오프라인/);

  const jsonRequest = new Request("https://example.com/study/not-cached.json", {
    headers: { Accept: "application/json" }
  });
  const jsonResponse = context.createOfflineResponse(jsonRequest);
  assert.equal(jsonResponse.status, 503);
  assert.equal(jsonResponse.headers.get("Content-Type"), "application/json; charset=UTF-8");
  assert.match(await jsonResponse.text(), /오프라인/);

  console.log("service-worker tests: 10 assertions passed");
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
