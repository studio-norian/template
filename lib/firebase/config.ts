import type { FirebaseOptions } from "firebase/app";

export interface FirebaseEnvironment {
  enabled?: string;
  apiKey?: string;
  authDomain?: string;
  projectId?: string;
  appId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  databaseURL?: string;
  functionsRegion?: string;
  useEmulators?: string;
  emulatorHost?: string;
  nodeEnv?: string;
}

export interface FirebaseConfig {
  options: FirebaseOptions;
  functionsRegion: string;
  emulatorHost: string | null;
}

function flag(value: string | undefined, name: string) {
  if (!value || value === "false") return false;
  if (value === "true") return true;
  throw new Error(`${name} must be true or false.`);
}

export function parseFirebaseConfig(
  env: FirebaseEnvironment,
): FirebaseConfig | null {
  if (!flag(env.enabled, "NEXT_PUBLIC_FIREBASE_ENABLED")) return null;

  const required = {
    apiKey: env.apiKey,
    authDomain: env.authDomain,
    projectId: env.projectId,
    appId: env.appId,
    storageBucket: env.storageBucket,
  };
  for (const [key, value] of Object.entries(required)) {
    if (!value?.trim())
      throw new Error(
        `Firebase configuration is missing ${key}. See .env.example.`,
      );
  }

  const useEmulators = flag(
    env.useEmulators,
    "NEXT_PUBLIC_FIREBASE_USE_EMULATORS",
  );
  const projectId = env.projectId!.trim();
  if (useEmulators && env.nodeEnv === "production") {
    throw new Error(
      "Firebase emulators are development-only. Disable them before building.",
    );
  }
  if (useEmulators && !projectId.startsWith("demo-")) {
    throw new Error(
      "Firebase emulators require a demo- project ID to avoid production fallback.",
    );
  }
  if (!useEmulators && projectId.startsWith("demo-")) {
    throw new Error("A demo- Firebase project requires emulators.");
  }
  const host = env.emulatorHost?.trim() || "127.0.0.1";
  if (useEmulators && !/^[a-zA-Z0-9.-]+$/.test(host)) {
    throw new Error(
      "Firebase emulator host must be a hostname or IPv4 address without a port or scheme.",
    );
  }
  if (env.databaseURL && new URL(env.databaseURL).protocol !== "https:") {
    throw new Error(
      "Firebase databaseURL must be an HTTPS Firebase database URL.",
    );
  }
  return {
    options: {
      apiKey: env.apiKey!.trim(),
      authDomain: env.authDomain!.trim(),
      projectId,
      appId: env.appId!.trim(),
      storageBucket: env.storageBucket!.trim(),
      ...(env.messagingSenderId?.trim()
        ? { messagingSenderId: env.messagingSenderId.trim() }
        : {}),
      ...(env.databaseURL?.trim()
        ? { databaseURL: env.databaseURL.trim() }
        : {}),
    },
    functionsRegion: env.functionsRegion?.trim() || "us-central1",
    emulatorHost: useEmulators ? host : null,
  };
}

export function readFirebaseConfig() {
  // Literal property access is required for Next.js public build-time substitution.
  return parseFirebaseConfig({
    enabled: process.env.NEXT_PUBLIC_FIREBASE_ENABLED,
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
    functionsRegion: process.env.NEXT_PUBLIC_FIREBASE_FUNCTIONS_REGION,
    useEmulators: process.env.NEXT_PUBLIC_FIREBASE_USE_EMULATORS,
    emulatorHost: process.env.NEXT_PUBLIC_FIREBASE_EMULATOR_HOST,
    nodeEnv: process.env.NODE_ENV,
  });
}
