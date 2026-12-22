// Lets Play Pot open without a connection. The network always comes first, so
// a phone with a working signal gets the newest version. Only the page and its
// own files are saved: never sign-in, live updates, or the owner dashboard.
const PAGE_CACHE = "play-pot-page-v1";
const FILE_CACHE = "play-pot-files-v1";
const PAGE = "/";
const SLOW_NETWORK_MILLISECONDS = 4000;

function isPlayPotPage(response) {
  return (
    response.status === 200 &&
    !response.redirected &&
    (response.headers.get("content-type") ?? "").startsWith("text/html")
  );
}

function findFiles(text, from) {
  const found = new Set();
  for (const [path] of text.matchAll(/\/?(?:_next\/static|fonts)\/[\w./-]+\.(?:js|css|woff2)/g)) {
    found.add(new URL(path.startsWith("/") ? path : `/${path}`, self.location.origin).pathname);
  }
  for (const [, path] of text.matchAll(/["'`](\.\.?\/[\w./-]+\.(?:js|css))["'`]/g)) {
    found.add(new URL(path, new URL(from, self.location.origin)).pathname);
  }
  return found;
}

// Saves every file first and the page last, so the saved page is never missing
// a file. If anything fails, the previous copy stays as it was.
async function savePage(response) {
  const files = await caches.open(FILE_CACHE);
  const needed = findFiles(await response.clone().text(), PAGE);
  for (const path of needed) {
    let file = await files.match(path, { ignoreVary: true });
    if (!file) {
      file = await fetch(path);
      if (file.status !== 200) throw new Error(`Could not save ${path}`);
      await files.put(path, file.clone());
    }
    // A Set visits entries added during the loop, so nested files are saved too.
    if (/\.(?:js|css)$/.test(path)) {
      for (const nested of findFiles(await file.text(), path)) needed.add(nested);
    }
  }
  const pages = await caches.open(PAGE_CACHE);
  await pages.put(PAGE, response);
  for (const request of await files.keys()) {
    if (!needed.has(new URL(request.url).pathname)) await files.delete(request);
  }
}

async function openPage(event) {
  const pages = await caches.open(PAGE_CACHE);
  const saved = await pages.match(PAGE, { ignoreVary: true });
  const fresh = fetch(event.request).then((response) => {
    if (isPlayPotPage(response)) {
      event.waitUntil(savePage(response.clone()).catch(() => undefined));
    }
    return response;
  });
  if (!saved) return fresh;

  event.waitUntil(fresh.catch(() => undefined));
  const slow = new Promise((resolve) => {
    setTimeout(() => resolve(saved), SLOW_NETWORK_MILLISECONDS);
  });
  const usable = fresh.then(
    (response) => (response.status >= 500 ? saved : response),
    () => saved,
  );
  return Promise.race([usable, slow]);
}

async function openFile(request) {
  const files = await caches.open(FILE_CACHE);
  return (await files.match(request, { ignoreVary: true })) ?? fetch(request);
}

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    fetch(PAGE, { cache: "no-store" })
      .then((response) => (isPlayPotPage(response) ? savePage(response) : undefined))
      .catch(() => undefined),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;
  if (request.mode === "navigate") {
    if (url.pathname === PAGE) event.respondWith(openPage(event));
    return;
  }
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/fonts/")) {
    event.respondWith(openFile(request));
  }
});
