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
} else if (!window.crossOriginIsolated && navigator.serviceWorker) {
  const again = () => {   // una sola vez seguida, para no recargar sin fin
    if (sessionStorage.getItem("aislado")) return;
    sessionStorage.setItem("aislado", "1");
    location.reload();
  };
  navigator.serviceWorker.addEventListener("controllerchange", again);
  navigator.serviceWorker.register("aislar.js").then(() => { if (navigator.serviceWorker.controller) again(); });
} else {
  sessionStorage.removeItem("aislado");
}
