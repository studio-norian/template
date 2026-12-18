import appConfig from "@/config/app.json";
const runtimeKey = "__" + appConfig.slug + "Firebase";
import { deleteApp, initializeApp, type FirebaseApp } from "firebase/app";
import {
  browserLocalPersistence,
  browserSessionPersistence,
  connectAuthEmulator,
  inMemoryPersistence,
  initializeAuth,
  type Auth,
} from "firebase/auth";
import {
  connectFirestoreEmulator,
  initializeFirestore,
  memoryLocalCache,
  type Firestore,
} from "firebase/firestore";
import {
  connectStorageEmulator,
  getStorage,
  type FirebaseStorage,
} from "firebase/storage";
import {
  connectFunctionsEmulator,
  getFunctions,
  type Functions,
} from "firebase/functions";
import {
  connectDatabaseEmulator,
  getDatabase,
  type Database,
} from "firebase/database";
import type { FirebaseConfig } from "./config";

export interface FirebaseClient {
  app: FirebaseApp;
  auth: Auth;
  firestore: Firestore;
  storage: FirebaseStorage;
  functions: Functions;
  database: Database | null;
}

type Runtime = { fingerprint: string; promise: Promise<FirebaseClient> };
const runtimeGlobal = globalThis as typeof globalThis & {
  [key: string]: Runtime | undefined;
};

export function initializeFirebaseClient(
  config: FirebaseConfig,
): Promise<FirebaseClient> {
  if (typeof window === "undefined")
    throw new Error("Firebase requires the browser runtime.");
  const fingerprint = JSON.stringify(config);
  const previous = runtimeGlobal[runtimeKey];
  if (previous) {
    if (previous.fingerprint !== fingerprint) {
      throw new Error(
        "Firebase configuration changed. Reload the application before switching projects or emulators.",
      );
    }
    return previous.promise;
  }
  // Retain the whole initialized service set across HMR, including emulator bindings.
  const runtime: Runtime = {
    fingerprint,
    promise: Promise.resolve().then(async () => {
      const app = initializeApp(config.options, appConfig.slug + "-client");
      try {
        const auth = initializeAuth(app, {
          persistence: [
            browserLocalPersistence,
            browserSessionPersistence,
            inMemoryPersistence,
          ],
        });
        const firestore = initializeFirestore(app, {
          localCache: memoryLocalCache(),
        });
        const storage = getStorage(app);
        const functions = getFunctions(app, config.functionsRegion);
        const database = config.options.databaseURL ? getDatabase(app) : null;
        if (config.emulatorHost) {
          const host = config.emulatorHost;
          connectAuthEmulator(auth, `http://${host}:9099`);
          connectFirestoreEmulator(firestore, host, 8080);
          connectStorageEmulator(storage, host, 9199);
          connectFunctionsEmulator(functions, host, 5001);
          if (database) connectDatabaseEmulator(database, host, 9000);
        }
        return { app, auth, firestore, storage, functions, database };
      } catch (error) {
        await deleteApp(app);
        throw error;
      }
    }),
  };
  runtimeGlobal[runtimeKey] = runtime;
  // Keep a failed initialization failed until reload rather than reusing partial services.
  return runtime.promise;
}
