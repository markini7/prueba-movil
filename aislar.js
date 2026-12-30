// GitHub no deja poner las cabeceras que Godot necesita para trabajar en segundo plano: las pone este ayudante del navegador.
// De paso pide siempre la última versión, para que recargar baste para ver lo nuevo.
if (typeof window === "undefined") {
  self.addEventListener("install", () => self.skipWaiting());
  self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
  self.addEventListener("fetch", e => {
    if (new URL(e.request.url).origin !== self.location.origin) return;
    e.respondWith(fetch(e.request.url, { cache: "no-cache", credentials: "same-origin" }).then(r => {
      const h = new Headers(r.headers);
      h.set("Cross-Origin-Opener-Policy", "same-origin");
      h.set("Cross-Origin-Embedder-Policy", "require-corp");
      h.set("Cross-Origin-Resource-Policy", "same-origin");
      return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h });
    }));
  });
} else if (!window.crossOriginIsolated) {
  // La primera vez hay que recargar una vez; mientras, se tapa el aviso de error de Godot.
  const note = document.createElement("div");
  note.style.cssText = "position:fixed;inset:0;z-index:9;display:grid;place-items:center;padding:24px;background:#332b3b;color:#fff;font:18px/1.5 sans-serif;text-align:center";
  note.textContent = "Preparando…";
  document.addEventListener("DOMContentLoaded", () => document.body.append(note));
  const fail = () => { note.textContent = "Este navegador no puede abrir el juego. Copia el enlace y ábrelo en Chrome o en Safari, sin modo incógnito."; };
  const again = () => {   // una sola vez seguida, para no recargar sin fin
    if (sessionStorage.getItem("aislado")) return fail();
    sessionStorage.setItem("aislado", "1");
    location.reload();
  };
  if (navigator.serviceWorker) {
    navigator.serviceWorker.addEventListener("controllerchange", again);
    navigator.serviceWorker.register("aislar.js").then(() => { if (navigator.serviceWorker.controller) again(); }, fail);
  } else {
    fail();
  }
} else {
  sessionStorage.removeItem("aislado");
}
