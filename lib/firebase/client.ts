import { readFirebaseConfig } from "./config";

export type { FirebaseClient } from "./runtime";

export async function getFirebaseClient() {
  if (typeof window === "undefined")
    throw new Error("Firebase requires the browser runtime.");
  const config = readFirebaseConfig();
  if (!config)
    throw new Error(
      "Firebase is disabled. Configure .env.local using .env.example.",
    );
  const { initializeFirebaseClient } = await import("./runtime");
  return initializeFirebaseClient(config);
}

/** Reserve this prefix for Firebase data; the provider removes it on identity changes. */
export function firebaseQueryKey(
  projectId: string,
  uid: string,
  ...parts: readonly unknown[]
) {
  return ["firebase", projectId, uid, ...parts] as const;
}
