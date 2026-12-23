import { test, expect, vi } from "vitest";
import * as sdk from "firebase/auth";
import * as account from "@/lib/firebase/auth";
import { getFirebaseClient, firebaseQueryKey } from "@/lib/firebase/client";
const { auth, config } = vi.hoisted(() => ({
  auth: {
    authStateReady: vi.fn(),
    currentUser: null as null | { uid: string },
  },
  config: vi.fn(),
}));
vi.mock("@/lib/firebase/config", () => ({ readFirebaseConfig: config }));
vi.mock("@/lib/firebase/runtime", () => ({
  initializeFirebaseClient: () => ({ auth }),
}));
vi.mock("firebase/auth", () => ({
  signInWithEmailAndPassword: vi.fn(),
  onIdTokenChanged: vi.fn(),
  createUserWithEmailAndPassword: vi.fn(),
  signOut: vi.fn(),
  sendPasswordResetEmail: vi.fn(),
  sendEmailVerification: vi.fn(),
  signInWithCustomToken: vi.fn(),
}));
test("disabled sessions reject access and query keys isolate projects and users", async () => {
  config.mockReturnValue(null);
  await expect(getFirebaseClient()).rejects.toThrow(/disabled/);
  expect(firebaseQueryKey("one", "bob", "drafts")).toEqual([
    "firebase",
    "one",
    "bob",
    "drafts",
  ]);
});
test("uses the configured session and verifies only a signed-in user", async () => {
  config.mockReturnValue({ projectId: "example" });
  const email = "sample@example.invalid";
  await account.registerWithEmail(email, "sample");
  expect(sdk.createUserWithEmailAndPassword).toHaveBeenCalledWith(
    auth,
    email,
    "sample",
  );
  await account.signInWithEmail(email, "sample");
  expect(sdk.signInWithEmailAndPassword).toHaveBeenCalledWith(
    auth,
    email,
    "sample",
  );
  await account.resetFirebasePassword(email);
  expect(sdk.sendPasswordResetEmail).toHaveBeenCalledWith(auth, email);
  await expect(account.sendFirebaseVerificationEmail()).rejects.toThrow(
    /Sign in/,
  );
  expect(sdk.sendEmailVerification).not.toHaveBeenCalled();
  auth.currentUser = { uid: "one" };
  await account.sendFirebaseVerificationEmail();
  expect(sdk.sendEmailVerification).toHaveBeenCalledWith(auth.currentUser);
  await account.signInWithFirebaseToken("fixture");
  expect(sdk.signInWithCustomToken).toHaveBeenCalledWith(auth, "fixture");
  await account.signOutFirebase();
  expect(sdk.signOut).toHaveBeenCalledWith(auth);
});

test("aborted initialization does not subscribe to the push identity", async () => {
  config.mockReturnValue({ projectId: "sample" });
  vi.doMock("@/lib/push/config", () => ({ enabled: true }));
  const { observeSession } = await import("@/lib/firebase/session");
  await expect(
    observeSession(AbortSignal.abort(), vi.fn(), vi.fn()),
  ).resolves.toBe(false);
});
