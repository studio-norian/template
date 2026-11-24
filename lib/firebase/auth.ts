import { getFirebaseClient } from "./client";

export async function signInWithEmail(email: string, password: string) {
  const [{ auth }, sdk] = await Promise.all([
    getFirebaseClient(),
    import("firebase/auth"),
  ]);
  return sdk.signInWithEmailAndPassword(auth, email, password);
}

export async function registerWithEmail(email: string, password: string) {
  const [{ auth }, sdk] = await Promise.all([
    getFirebaseClient(),
    import("firebase/auth"),
  ]);
  return sdk.createUserWithEmailAndPassword(auth, email, password);
}

export async function signOutFirebase() {
  const [{ auth }, sdk] = await Promise.all([
    getFirebaseClient(),
    import("firebase/auth"),
  ]);
  await sdk.signOut(auth);
}

export async function resetFirebasePassword(email: string) {
  const [{ auth }, sdk] = await Promise.all([
    getFirebaseClient(),
    import("firebase/auth"),
  ]);
  await sdk.sendPasswordResetEmail(auth, email);
}

export async function sendFirebaseVerificationEmail() {
  const [{ auth }, sdk] = await Promise.all([
    getFirebaseClient(),
    import("firebase/auth"),
  ]);
  await auth.authStateReady();
  if (!auth.currentUser)
    throw new Error("Sign in before requesting email verification.");
  await sdk.sendEmailVerification(auth.currentUser);
}

/** For a trusted external identity flow; never create custom tokens in this client. */
export async function signInWithFirebaseToken(token: string) {
  const [{ auth }, sdk] = await Promise.all([
    getFirebaseClient(),
    import("firebase/auth"),
  ]);
  return sdk.signInWithCustomToken(auth, token);
}
