"use client";

import { createContext, use, useEffect, useState, type ReactNode } from "react";
import type { User } from "firebase/auth";
import { useQueryClient } from "@tanstack/react-query";
import type { FirebaseClient } from "@/lib/firebase/client";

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
    const controller = new AbortController();
    const { signal } = controller;
    let identity: string | null | undefined;
    const clear = () => queryClient.removeQueries({ queryKey: ["firebase"] });
    const failed = (error: unknown) => {
      if (signal.aborted) return;
      clear();
      setSession({
        ...initialSession,
        status: "error",
        error:
          error instanceof Error
            ? error
            : new Error("Firebase initialization failed."),
      });
    };
    async function start() {
      const flag = process.env.NEXT_PUBLIC_FIREBASE_ENABLED;
      if (flag && flag !== "false") {
        const { observeSession } = await import("@/lib/firebase/session");
        if (signal.aborted) return;
        const subscribed = await observeSession(
          signal,
          (client, user) => {
            const next = user?.uid ?? null;
            if (identity !== next) clear();
            identity = next;
            setSession({
              status: user ? "authenticated" : "unauthenticated",
              user,
              client,
              error: null,
            });
          },
          failed,
        );
        if (subscribed || signal.aborted) return;
      }
      setSession({ ...initialSession, status: "disabled" });
    }
    void start().catch(failed);
    return () => {
      controller.abort();
      clear();
    };
  }, [queryClient]);

  return <FirebaseContext value={session}>{children}</FirebaseContext>;
}

export function useFirebase() {
  const session = use(FirebaseContext);
  if (!session)
    throw new Error("useFirebase must be used inside FirebaseProvider.");
  return session;
}
