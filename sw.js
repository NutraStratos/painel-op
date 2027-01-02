// Service worker do painel: so recebe Web Push e abre o painel ao tocar. Sem cache, sem dados (nao guarda nada).
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("push", (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "🛒 Novo pedido!", {
    body: d.body || "",
    icon: "icon-192.png",
    badge: "icon-192.png",
    tag: "pedido-" + Date.now(), // uma notificacao por pedido (nao substitui a anterior)
    data: { url: d.url || self.registration.scope },
  }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const alvo = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((lista) => {
    for (const c of lista) { if (c.url.startsWith(self.registration.scope) && "focus" in c) return c.focus(); }
    return self.clients.openWindow(alvo);
  }));
});
