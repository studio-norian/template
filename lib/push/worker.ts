export async function notificationWorker() {
  const registration = await navigator.serviceWorker.register(
    "/push-worker.js",
    { scope: "/push-messaging/" },
  );
  if (!registration.active) {
    const worker = registration.installing ?? registration.waiting;
    if (worker)
      await new Promise<void>((resolve, reject) => {
        const timer = setTimeout(() => reject(Error("worker timeout")), 15000);
        const check = () => {
          if (worker.state !== "activated" && worker.state !== "redundant")
            return;
          clearTimeout(timer);
          worker.removeEventListener("statechange", check);
          if (worker.state === "activated") resolve();
          else reject(Error("worker failed"));
        };
        worker.addEventListener("statechange", check);
        check();
      });
  }
  return registration;
}
