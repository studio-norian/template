import type { User } from "firebase/auth";
import { readFirebaseConfig } from "./config";
import { getFirebaseClient, type FirebaseClient } from "./client";
import { enabled as pushEnabled } from "@/lib/push/config";

export async function observeSession(
  signal: AbortSignal,
  changed: (client: FirebaseClient, user: User | null) => void,
  failed: (error: Error) => void,
) {
  if (!readFirebaseConfig()) return false;
  const [client, { onIdTokenChanged }, push] = await Promise.all([
    getFirebaseClient(),
    import("firebase/auth"),
    pushEnabled ? import("@/lib/push/client") : null,
  ]);
  if (signal.aborted) return false;
  const unsubscribe = onIdTokenChanged(
    client.auth,
    (user) => {
      if (signal.aborted) return;
      push?.setPushIdentity(user);
      changed(client, user);
    },
    (error) => {
      if (signal.aborted) return;
      push?.setPushIdentity(null);
      failed(error);
    },
  );
  signal.addEventListener("abort", unsubscribe, { once: true });
  return true;
}
