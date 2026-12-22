import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const ORIGIN = "https://play-pot.test";
const source = await readFile(new URL("../public/sw.js", import.meta.url), "utf8");

function page(version) {
  return `<html><link href="/_next/static/css/${version}.css"><script src="/_next/static/chunks/${version}.js"></script></html>`;
}

function site(version) {
  return {
    "/": [page(version), "text/html; charset=utf-8"],
    [`/_next/static/css/${version}.css`]: [`src:url(/fonts/Nunito.woff2)`, "text/css"],
    [`/_next/static/chunks/${version}.js`]: [`import "./${version}-part.js"`, "text/javascript"],
    [`/_next/static/chunks/${version}-part.js`]: ["part", "text/javascript"],
    "/fonts/Nunito.woff2": ["font", "font/woff2"],
  };
}

function startWorker(files) {
  const stores = new Map();
  const network = { files, mode: "ok" };
  const handlers = {};
  const key = (request) =>
    new URL(typeof request === "string" ? request : request.url, ORIGIN).pathname;
  const caches = {
    async open(name) {
      if (!stores.has(name)) stores.set(name, new Map());
      const store = stores.get(name);
      return {
        match: async (request) => store.get(key(request))?.clone(),
        put: async (request, response) => void store.set(key(request), response),
        delete: async (request) => store.delete(key(request)),
        keys: async () => [...store.keys()].map((path) => ({ url: ORIGIN + path })),
      };
    },
  };
  vm.runInNewContext(source, {
    self: {
      location: { origin: ORIGIN },
      addEventListener: (name, handler) => void (handlers[name] = handler),
      skipWaiting() {},
      clients: { claim: async () => undefined },
    },
    caches,
    URL,
    // The 4-second wait is shortened to keep the test quick.
    setTimeout: (callback) => setTimeout(callback, 20),
    fetch: async (request) => {
      if (network.mode === "off") throw new TypeError("offline");
      if (network.mode === "slow") return new Promise(() => {});
      if (network.mode === "error") return new Response("down", { status: 503 });
      const file = network.files[key(request)];
      if (!file) return new Response("missing", { status: 404 });
      return new Response(file[0], { headers: { "content-type": file[1] } });
    },
  });

  async function dispatch(name, details = {}) {
    const waiting = [];
    let answer;
    handlers[name]({
      ...details,
      waitUntil: (promise) => void waiting.push(promise),
      respondWith: (promise) => void (answer = promise),
    });
    const response = await answer;
    if (network.mode !== "slow") {
      for (const promise of waiting) await promise;
    }
    return response;
  }
  const get = (path, options = {}) =>
    dispatch("fetch", {
      request: { url: ORIGIN + path, method: "GET", mode: "navigate", ...options },
    });
  const saved = () => [...stores.values()].flatMap((store) => [...store.keys()]).sort();
  return { network, dispatch, get, saved };
}

test("opens the saved page and all its files without a connection", async () => {
  const worker = startWorker(site("v1"));
  await worker.dispatch("install");
  for (const mode of ["off", "slow", "error"]) {
    worker.network.mode = mode;
    assert.equal(await (await worker.get("/")).text(), page("v1"), mode);
    for (const path of Object.keys(site("v1")).filter((name) => name !== "/")) {
      const response = await worker.get(path, { mode: "no-cors" });
      assert.equal(await response.text(), site("v1")[path][0], `${mode} ${path}`);
    }
  }
});

test("a phone with signal gets the newest version and drops the old one", async () => {
  const worker = startWorker(site("v1"));
  await worker.dispatch("install");
  worker.network.files = site("v2");
  assert.equal(await (await worker.get("/")).text(), page("v2"));
  worker.network.mode = "off";
  assert.equal(await (await worker.get("/")).text(), page("v2"));
  assert.deepEqual(worker.saved(), Object.keys(site("v2")).sort());
});

test("keeps the old copy whole when an update only partly downloads", async () => {
  const worker = startWorker(site("v1"));
  await worker.dispatch("install");
  const broken = site("v2");
  delete broken["/_next/static/chunks/v2-part.js"];
  worker.network.files = broken;
  await worker.get("/");
  worker.network.mode = "off";
  assert.equal(await (await worker.get("/")).text(), page("v1"));
  for (const path of Object.keys(site("v1"))) assert.ok(worker.saved().includes(path), path);
});

test("never handles or saves sign-in, live updates, or the owner dashboard", async () => {
  const worker = startWorker({
    ...site("v1"),
    "/api/guest": ["{}", "application/json"],
    "/api/admin/live": ["{}", "application/json"],
    "/admin": [page("v1"), "text/html"],
  });
  await worker.dispatch("install");
  assert.equal(await worker.get("/api/guest", { mode: "cors" }), undefined);
  assert.equal(await worker.get("/api/admin/live", { mode: "cors" }), undefined);
  assert.equal(await worker.get("/admin"), undefined);
  assert.equal(await worker.get("/api/live", { method: "POST", mode: "cors" }), undefined);
  assert.deepEqual(worker.saved(), Object.keys(site("v1")).sort());
});
