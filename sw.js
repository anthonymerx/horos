/* Generated from the complete production edition. */
const EDITION = "2160d4e366f643bccc9c";
const CACHE = 'horos-' + EDITION;
const transfer = (function verifiedTransferRuntime() {
  const totalLimit = 180_000;
  const idleLimit = 15_000;
  function error(name        , message        )        {
    const result = new Error(message);
    result.name = name;
    return result;
  }
  function scope(signal              ) {
    const controller = new AbortController();
    const cancel = () => controller.abort(signal?.reason);
    if (signal?.aborted) cancel();
    else signal?.addEventListener("abort", cancel, { once: true });
    const deadline = setTimeout(
      () =>
        controller.abort(
          error("TransferTimeoutError", "The file exceeded the three-minute transfer limit"),
        ),
      totalLimit,
    );
    return {
      controller,
      close() {
        clearTimeout(deadline);
        signal?.removeEventListener("abort", cancel);
      },
    };
  }
  async function read(
    response          ,
    identity                  ,
    controller                 ,
  )                                   {
    controller.signal.throwIfAborted();
    if (!response.ok) {
      void response.body?.cancel().catch(() => {});
      throw error("TransferHttpError", `Could not load the file (HTTP ${response.status})`);
    }
    if (!response.body)
      throw error(
        "TransferIntegrityError",
        "The downloaded file does not match this edition (no body)",
      );
    const reader = response.body.getReader();
    const buffer = new Uint8Array(identity.bytes);
    let length = 0;
    let completed = false;
    let idle                                           ;
    const progress = () => {
      clearTimeout(idle);
      idle = setTimeout(
        () =>
          controller.abort(
            error("TransferTimeoutError", "The file stopped making progress for fifteen seconds"),
          ),
        idleLimit,
      );
    };
    const cancel = () => {
      void reader.cancel(controller.signal.reason).catch(() => {});
    };
    controller.signal.addEventListener("abort", cancel, { once: true });
    try {
      progress();
      for (;;) {
        const { done, value } = await reader.read();
        controller.signal.throwIfAborted();
        if (done) {
          completed = true;
          break;
        }
        if (!value.byteLength) continue;
        progress();
        if (length + value.byteLength > buffer.length)
          throw error(
            "TransferIntegrityError",
            "The downloaded file does not match this edition (too many bytes)",
          );
        buffer.set(value, length);
        length += value.byteLength;
      }
      clearTimeout(idle);
      if (length !== buffer.length)
        throw error(
          "TransferIntegrityError",
          "The downloaded file does not match this edition (wrong length)",
        );
      const hash = Array.from(
        new Uint8Array(await crypto.subtle.digest("SHA-256", buffer)),
        (byte) => byte.toString(16).padStart(2, "0"),
      ).join("");
      controller.signal.throwIfAborted();
      if (hash !== identity.sha256)
        throw error(
          "TransferIntegrityError",
          "The downloaded file failed its source check. No substituted file will be used",
        );
      return buffer;
    } finally {
      clearTimeout(idle);
      controller.signal.removeEventListener("abort", cancel);
      if (!completed) void reader.cancel().catch(() => {});
      reader.releaseLock();
    }
  }
  async function readBytes(response          , identity                  , signal              ) {
    const request = scope(signal);
    try {
      return await read(response, identity, request.controller);
    } catch (caught) {
      if (request.controller.signal.aborted) throw request.controller.signal.reason;
      throw caught;
    } finally {
      request.close();
    }
  }
  async function fetchBytes(
    url        ,
    identity                  ,
    signal              ,
    headerLimit = 60_000,
    cache               = "no-store",
  ) {
    const request = scope(signal);
    const { controller } = request;
    const headers = setTimeout(
      () =>
        controller.abort(
          error("TransferTimeoutError", "The server did not begin sending the file in time"),
        ),
      headerLimit,
    );
    try {
      controller.signal.throwIfAborted();
      let response          ;
      try {
        response = await fetch(url, {
          signal: controller.signal,
          cache,
          headers: { "X-Horos-Transfer": "verified" },
        });
      } catch (caught) {
        controller.signal.throwIfAborted();
        throw error(
          "TransferNetworkError",
          `Could not load the file: ${caught instanceof Error ? caught.message : "the source could not be reached"}`,
        );
      }
      clearTimeout(headers);
      return { bytes: await read(response, identity, controller), response };
    } catch (caught) {
      if (controller.signal.aborted) throw controller.signal.reason;
      throw caught;
    } finally {
      clearTimeout(headers);
      request.close();
    }
  }
  return { fetchBytes, readBytes };
})();
const FILES = [{"url":"/horos/assets/conditionals-DFlinm-K.css","hash":"40efdb85a09c107112657a07d0754f55c58b7f22865b85fbbc3de83ac6e4cc83","bytes":9718},{"url":"/horos/assets/conditionals-sMprkBif.js","hash":"d43cabf16ff5e42d0d1f767e18fd721574f2a4246ec16c9fc9a4d5b07863f896","bytes":43173},{"url":"/horos/assets/index-3SWzw2hO.js","hash":"fef6a10bda93dbe5f2484f2533ae610e80fdf295fe1e6286b00d8b263cac0df3","bytes":50623},{"url":"/horos/assets/index-D0iTZpS4.css","hash":"bdf8abb3ea0404f8e17eaa1eb36811b8ecfd705a4ac4f19787f3e31eb734c83f","bytes":12519},{"url":"/horos/assets/offline-b_cgAb-l.js","hash":"bad0852194e5ef22ed03a1fc2305717f54864a82958945f9d063b77be0d6b824","bytes":15575},{"url":"/horos/conditionals.html","hash":"e2c565206434d56ae5dfa4af1d74e79e89267b464ab286c928193db6632fea7e","bytes":13528},{"url":"/horos/favicon.svg","hash":"b743fbd2d73b8cae622aa658af6176359bb4a5fdaf318784f75f189c68842add","bytes":399},{"url":"/horos/fonts/literata-OFL.txt","hash":"8742963604cd89dc81437811a850018fc03b2bfad686d7422c8235967c87614e","bytes":4389},{"url":"/horos/fonts/literata.woff2","hash":"99efd2b91637e922059a38d459abeceade161dc868b47318fa3b9c99137293db","bytes":396664},{"url":"/horos/fonts/provenance.json","hash":"a33529cd8d64a41671cbfa367a56f0180d399810f3434f8c00b6e0e07e3115a2","bytes":637},{"url":"/horos/fonts/sourcesans3-OFL.txt","hash":"09746787287a289323b0ec3cff4d1a4a801331b82b7207c1e186f5d26619a392","bytes":4579},{"url":"/horos/fonts/sourcesans3.woff2","hash":"5f16566f7a40d39b339ad26be151fa5a1ab1f0c2574c7a2e619765584a1acbd8","bytes":170188},{"url":"/horos/index.html","hash":"bfd33e3aa1f232e52111434ee1903d86a94102588402a26d6bc085dee0ea51a0","bytes":14854},{"url":"/horos/LICENSE.txt","hash":"9d8459a6d599b606a8115f358353377a6b84c42a452b8782b7a77b9e8af4c10b","bytes":4659},{"url":"/horos/sources/bekker-p24.jpg","hash":"acb61feb74c9a7e5c532708ee1826fc6054d82e294aeef539a4a315fbe6f109a","bytes":863245},{"url":"/horos/sources/bekker-p25.jpg","hash":"7ee0106dc32eb37e32477d9e62f433b2ca14a64118a9fe3bfe1fffbf91f25d2d","bytes":974737},{"url":"/horos/sources/bekker-p26.jpg","hash":"13ce538bb4c850041e77f3672fe7228587a90cfbc1497c49190bd28f9e4d6048","bytes":935958},{"url":"/horos/sources/bekker-p28.jpg","hash":"a93760f9e0f3bc05114cc6e50e2e6dbd6b04d325baba2241cf0f2bd6801f4c9b","bytes":999080},{"url":"/horos/sources/conditionals/manifest.json","hash":"66a95fdc761dc175216ed95ccfa94189f4bcc98befff4ee2d7a1e275f0d983e0","bytes":2024},{"url":"/horos/sources/conditionals/mutschmann-p92.jpg","hash":"c9ac0eac6934f6b537f25d35e320f1e67d0db3e6e9e9fb77e1e14c607e7ddfed","bytes":695470},{"url":"/horos/sources/conditionals/mutschmann-p93.jpg","hash":"e48fc4b73dea853b8009454ae1a20cc19ffc9d4dd8728b9f9f14dc9e9cc5bbd1","bytes":749017},{"url":"/horos/sources/conditionals/NOTICE.txt","hash":"f889a1a277f8bd7c0d356fd7ee5cdbfc86d0aecf2b3352bca0f0f44fa7845141","bytes":2513},{"url":"/horos/sources/manifest.json","hash":"7c53aed943ac2f065494500a1a7c00b2e8ddc6e893d170cb548c3c8f0a9a32bf","bytes":2665},{"url":"/horos/sources/NOTICE.txt","hash":"8c144415f93f096bc6d36e4bbedc8b354f517bd88108aac798162fe79bce4753","bytes":1752}];
const allowed = new Map(FILES.map(file => [new URL(file.url, self.location.origin).href, file]));
const digest = async bytes => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), b => b.toString(16).padStart(2, '0')).join('');
let invalidationSent = false;
async function notifyClients(type) {
  const pages = await self.clients.matchAll({type:'window'});
  for (const page of pages) page.postMessage({type,edition:EDITION});
}
async function invalidateClients() {
  if (invalidationSent) return;
  invalidationSent = true;
  await notifyClients('inventory-invalidated');
}
async function restoreClients() {
  if (!invalidationSent) return;
  invalidationSent = false;
  await notifyClients('inventory-restored');
}
async function storedInventoryComplete() {
  for (const file of FILES) {
    if (!await matches(await caches.match(file.url, {cacheName:CACHE}), file)) return false;
  }
  return true;
}
async function matches(response, file) {
  if (!response || !response.ok) return false;
  const bytes = await response.arrayBuffer();
  return bytes.byteLength === file.bytes && await digest(bytes) === file.hash;
}
const pendingTransfers = new Map();
async function fetchEdition(file) {
  let pending = pendingTransfers.get(file.url);
  if (!pending) {
    pending = (async () => {
      const {bytes, response} = await transfer.fetchBytes(file.url, {bytes:file.bytes, sha256:file.hash}, undefined, 60000, 'reload');
      const headers = new Headers(response.headers);
      headers.delete('Content-Encoding');
      headers.set('Content-Length', String(bytes.byteLength));
      return new Response(bytes, {status:response.status, statusText:response.statusText, headers});
    })();
    pendingTransfers.set(file.url, pending);
    pending.then(() => pendingTransfers.delete(file.url), () => pendingTransfers.delete(file.url));
  }
  // Every reader owns a body; a simultaneous inventory repair shares the fetch.
  return (await pending).clone();
}
async function pruneOldCaches() {
  for (const name of await caches.keys()) if (name.startsWith('horos-') && name !== CACHE) await caches.delete(name);
}
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  // Reuse old files only after verification against this edition's identities.
  const older = (await caches.keys()).filter(name => name.startsWith('horos-') && name !== CACHE);
  for (const file of FILES) {
    if (await matches(await cache.match(file.url), file)) continue;
    for (const name of older) {
      const saved = await caches.match(file.url, {cacheName:name});
      if (saved && await matches(saved.clone(), file)) { await cache.put(file.url, saved); break; }
    }
  }
  // Firefox bounds installation independently of an individual fetch timeout.
  // Keep the workshop operable first. Pages retain large sources and fonts next.
  for (const file of FILES.filter(file => !/\.(?:jpg|woff2)$/.test(file.url))) {
    if (await matches(await cache.match(file.url), file)) continue;
    await cache.put(file.url, await fetchEdition(file));
  }
  // Verified partial files survive an interrupted install and can resume later.
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  if (await storedInventoryComplete()) await pruneOldCaches();
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  // Page-owned verified reads must stream outside a worker's event lifetime.
  if (event.request.headers.get('X-Horos-Transfer') === 'verified') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === '/horos/') url.pathname += 'index.html';
  url.search = ''; url.hash = '';
  const file = allowed.get(url.href);
  if (!file) return;
  event.respondWith((async () => {
    const saved = await caches.match(url.href, {cacheName:CACHE});
    if (saved && await matches(saved.clone(), file)) return saved;
    await invalidateClients();
    try {
      const response = await fetchEdition(file);
      try {
        await (await caches.open(CACHE)).put(file.url, response.clone());
        if (invalidationSent && await storedInventoryComplete()) await restoreClients();
      }
      catch {} // A connected read can succeed without claiming offline retention.
      return response;
    } catch {
      return new Response('This file is unavailable for the current Horos edition. Reconnect and reopen the workshop.', {status:503, headers:{'Content-Type':'text/plain;charset=utf-8'}});
    }
  })());
});
self.addEventListener('message', event => {
  if (event.data?.type === 'retained' && event.data.edition === EDITION) {
    event.waitUntil((async () => {
      if (await storedInventoryComplete()) { await pruneOldCaches(); await restoreClients(); }
    })());
    return;
  }
  if (event.data?.type !== 'inventory' || !event.ports[0]) return;
  event.waitUntil((async () => {
    const missing = [];
    for (const [index, file] of FILES.entries()) {
      event.ports[0].postMessage({edition:EDITION,progress:true,checked:index,files:FILES.length});
      if (!await matches(await caches.match(file.url, {cacheName:CACHE}), file)) missing.push(file);
    }
    if (missing.length) await invalidateClients();
    else { await pruneOldCaches(); await restoreClients(); }
    event.ports[0].postMessage({edition:EDITION,complete:missing.length === 0,files:FILES.length,missing});
  })().catch(async () => {
    await invalidateClients();
    event.ports[0].postMessage({edition:EDITION,complete:false});
  }));
});
