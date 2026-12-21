// FCM data messages are displayed exactly once, even with no open page.
self.addEventListener("push", (event) => {
  const message = event.data?.json()?.data;
  if (!message?.title) return;
  event.waitUntil(
    self.registration.showNotification(message.title, {
      body: message.body,
      tag: message.id,
      data: { route: message.route },
    }),
  );
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const route = event.notification.data?.route;
  const target = new URL("/", self.location.origin);
  if (
    typeof route === "string" &&
    /^\/(?:[a-z0-9-]+\/)*[a-z0-9-]*$/.test(route)
  )
    target.searchParams.set("pushRoute", route);
  event.waitUntil(self.clients.openWindow(target.href));
});
