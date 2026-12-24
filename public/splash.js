const BADGE_BY_SERVICE = {
  "env-manager": "badge-env",
  "dataset-compiler": "badge-datasets",
  "training-suite": "badge-training",
  ailemgend: "badge-helper",
};

let services = [];

async function loadServices() {
  if (services.length > 0) return services;
  const res = await fetch("/src/generated/ecosystem.json", { method: "GET" });
  const eco = await res.json();
  const host = eco?.identity?.bind_host || "127.0.0.1";
  services = (eco.services || [])
    .filter((svc) => svc.id in BADGE_BY_SERVICE)
    .map((svc) => ({
      id: BADGE_BY_SERVICE[svc.id],
      url: `http://${host}:${svc.port}${svc.liveness_path || svc.health_path}`,
    }));
  const verEl = document.getElementById("splash-version");
  if (verEl && eco?.versions?.gui) {
    verEl.textContent = eco.versions.gui;
  }
  return services;
}

async function probe(url) {
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), 1200);
  try {
    const res = await fetch(url, { method: "GET", signal: ctrl.signal });
    return res.ok;
  } catch (err) {
    console.debug("[Splash] Probe pending:", url, err);
    return false;
  } finally {
    window.clearTimeout(timer);
  }
}

function setBadge(id, text, cls) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = text;
  el.className = `splash-badge ${cls}`;
}

async function poll() {
  const list = await loadServices();
  if (list.length === 0) return;
  const states = await Promise.all(list.map((s) => probe(s.url)));
  let ready = 0;
  list.forEach((svc, idx) => {
    if (states[idx]) {
      ready += 1;
      setBadge(svc.id, "ONLINE", "splash-badge-online");
    } else {
      setBadge(svc.id, "STARTING...", "splash-badge-starting");
    }
  });

  const allServicesUp = ready === list.length;
  if (allServicesUp) {
    setBadge("badge-gui", "LOADING...", "splash-badge-starting");
    const sub = document.getElementById("splash-subtitle");
    if (sub) sub.textContent = "Preparing LemGendary AI Studio GUI for you.";
  } else {
    setBadge("badge-gui", "OFFLINE", "splash-badge-offline");
  }

  const total = list.length + 1;
  const bar = document.getElementById("splash-progress-bar");
  const txt = document.getElementById("splash-progress-text");
  const pct = Math.round((ready / total) * 100);
  if (bar) {
    bar.max = total;
    bar.value = ready;
  }
  if (txt) txt.textContent = `${ready} / ${total} ready (${pct}%)`;
}

void poll();
window.setInterval(() => {
  void poll();
}, 600);
