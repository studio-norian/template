"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { setPushIdentity } from "@/lib/push/client";
import type { User } from "firebase/auth";
import { useQueryClient } from "@tanstack/react-query";
import { readFirebaseConfig } from "@/lib/firebase/config";
import { getFirebaseClient, type FirebaseClient } from "@/lib/firebase/client";

export interface FirebaseSession {
  status:
    "loading" | "disabled" | "authenticated" | "unauthenticated" | "error";
  user: User | null;
  client: FirebaseClient | null;
  error: Error | null;
}

const initialSession: FirebaseSession = {
  status: "loading",
  user: null,
  client: null,
  error: null,
};
const FirebaseContext = createContext<FirebaseSession | null>(null);

export function FirebaseProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState(initialSession);
  const queryClient = useQueryClient();

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;
    let identity: string | null | undefined;

    function clearPrivateQueries() {
      // Removing a query also cancels its retryer; late promises cannot restore that query.
      queryClient.removeQueries({ queryKey: ["firebase"] });
    }

    void (async () => {
      try {
        if (!readFirebaseConfig()) {
          if (active) setSession({ ...initialSession, status: "disabled" });
          return;
        }
        const [client, { onIdTokenChanged }] = await Promise.all([
          getFirebaseClient(),
          import("firebase/auth"),
        ]);
        if (!active) return;
        unsubscribe = onIdTokenChanged(
          client.auth,
          (user) => {
            if (!active) return;
            setPushIdentity(user);
            const nextIdentity = user?.uid ?? null;
            if (identity !== nextIdentity) clearPrivateQueries();
            identity = nextIdentity;
            setSession({
              status: user ? "authenticated" : "unauthenticated",
              user,
              client,
              error: null,
            });
          },
          (error) => {
            if (!active) return;
            clearPrivateQueries();
            setPushIdentity(null);
            setSession({ ...initialSession, status: "error", error });
          },
        );
      } catch (error) {
        if (active) {
          clearPrivateQueries();
          setSession({
            ...initialSession,
            status: "error",
            error:
              error instanceof Error
                ? error
                : new Error("Firebase initialization failed."),
          });
        }
      }
    })();

    return () => {
      active = false;
      unsubscribe?.();
      clearPrivateQueries();
    };
  }, [queryClient]);

  return (
    <FirebaseContext.Provider value={session}>
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebase() {
  const session = useContext(FirebaseContext);
  if (!session)
    throw new Error("useFirebase must be used inside FirebaseProvider.");
  return session;
}
