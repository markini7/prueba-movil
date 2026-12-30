// El juego a la medida real de la pantalla (la muesca y la barra del navegador engañan a Godot) y a pantalla completa.
(() => {
  const css = document.createElement("style");
  css.textContent = `
    html, body { background: #332b3b !important; width: 100%; height: 100%; overflow: hidden; }
    #canvas { position: fixed; left: 0; top: 0; }
    #hueco { position: fixed; inset: 0; visibility: hidden; pointer-events: none; }
    #bordes { position: fixed; visibility: hidden; pointer-events: none; padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left); }`;
  document.head.append(css);
  const make = id => { const d = document.createElement("div"); d.id = id; document.documentElement.append(d); return d; };
  const room = make("hueco"), edges = make("bordes");
  // Godot pregunta el tamaño con innerWidth e innerHeight: se le da el del hueco que hay de verdad.
  const own = name => Object.getOwnPropertyDescriptor(window, name).get.bind(window);
  const wide = own("innerWidth"), high = own("innerHeight");
  Object.defineProperty(window, "innerWidth", { configurable: true, get: () => room.clientWidth || wide() });
  Object.defineProperty(window, "innerHeight", { configurable: true, get: () => room.clientHeight || high() });
  // Al girar, el iPhone puede quedarse con las medidas de antes: quitar y poner esta etiqueta le hace medir otra vez.
  const view = document.querySelector("meta[name=viewport]"), said = view.content;
  const again = () => {
    view.content = said.replace(", viewport-fit=cover", "");
    requestAnimationFrame(() => { view.content = said; window.scrollTo(0, 0); });
  };
  const turn = matchMedia("(orientation: landscape)");
  turn.addEventListener("change", () => { for (const t of [100, 500, 1200]) setTimeout(again, t); });

  // Para ver en una captura qué cree el móvil que mide (provisional, hasta que se vea bien en el de Marcos).
  window.medidas = () => {
    const v = window.visualViewport, r = document.getElementById("canvas").getBoundingClientRect(), s = getComputedStyle(edges);
    const n = (...a) => a.map(x => Math.round(parseFloat(x))).join(" ");
    return `v ${n(wide(), high())} | vv ${n(v.width, v.height, v.offsetLeft, v.offsetTop)} | h ${n(room.clientWidth, room.clientHeight)}\n`
      + `c ${n(r.x, r.y, r.width, r.height)} | s ${n(screen.width, screen.height)} | b ${n(s.paddingLeft, s.paddingTop, s.paddingRight, s.paddingBottom)} | y ${n(scrollX, scrollY)} | ${window.sinBarra() ? "app" : "web"}`;
  };

  // Lo que tapan la muesca y las esquinas: izquierda, arriba, derecha. Lo lee tactil.gd.
  window.margenes = () => {
    const s = getComputedStyle(edges);
    return [s.paddingLeft, s.paddingTop, s.paddingRight].map(parseFloat).join(",");
  };
  // A veces Godot se queda con un tamaño viejo: si dos veces seguidas no coincide con el lienzo, se le hace medir otra vez.
  let odd = 0;
  window.remedir = (w, h) => {
    const c = document.getElementById("canvas");
    odd = c.width === w && c.height === h ? 0 : odd + 1;
    if (odd > 1) { odd = 0; c.width = 1; }
  };
  window.sinBarra = () => navigator.standalone === true || matchMedia("(display-mode: fullscreen), (display-mode: standalone)").matches;

  const explain = () => {
    const note = document.createElement("div");
    note.style.cssText = "position:fixed;inset:0;z-index:9;display:grid;place-items:center;padding:24px;background:#332b3bf2;color:#fff;font:18px/1.6 sans-serif;text-align:center";
    note.innerHTML = "<div><b>Para jugar sin la barra del navegador</b><br><br>1. Toca el botón de compartir (el cuadrado con la flecha hacia arriba).<br>2. Elige «Añadir a pantalla de inicio».<br>3. Abre el juego desde el icono nuevo.<br><br><small>Toca aquí para cerrar</small></div>";
    const open = Date.now();
    note.addEventListener("click", () => { if (Date.now() - open > 400) note.remove(); });
    document.body.append(note);
  };
  window.pantallaCompleta = () => {
    if (document.fullscreenElement) { document.exitFullscreen(); return; }
    if (!document.fullscreenEnabled) { explain(); return; }
    document.documentElement.requestFullscreen({ navigationUI: "hide" }).catch(explain);
  };
})();
