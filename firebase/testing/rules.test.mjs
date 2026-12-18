import assert from "node:assert/strict";
import { test } from "node:test";
import { initializeApp, deleteApp } from "firebase/app";
import {
  initializeAuth,
  inMemoryPersistence,
  connectAuthEmulator,
  signInAnonymously,
  signOut,
} from "firebase/auth";
import {
  initializeFirestore,
  connectFirestoreEmulator,
  doc,
  setDoc,
  getDoc,
  getDocs,
  collection,
  deleteDoc,
} from "firebase/firestore";
import {
  getStorage,
  connectStorageEmulator,
  ref as fileRef,
  uploadBytes,
  getMetadata,
  deleteObject,
} from "firebase/storage";
import {
  getDatabase,
  connectDatabaseEmulator,
  ref,
  set,
  get,
  remove,
  goOffline,
} from "firebase/database";

// No Admin context: every assertion uses the actual authenticated/unauthenticated client.
test("Firebase emulators enforce private namespaces and deny all other paths", async (t) => {
  assert.equal(
    process.env.FIRESTORE_EMULATOR_HOST,
    "127.0.0.1:8080",
    "Run npm run test:firebase:rules, never against a cloud project.",
  );
  const clients = [];
  function client(name) {
    const app = initializeApp(
      {
        projectId: "demo-template",
        apiKey: "demo-key",
        appId: "demo-app",
        storageBucket: "demo-template.appspot.com",
        databaseURL: "https://demo-template-default-rtdb.firebaseio.com",
      },
      name,
    );
    const auth = initializeAuth(app, { persistence: inMemoryPersistence });
    connectAuthEmulator(auth, "http://127.0.0.1:9099", {
      disableWarnings: true,
    });
    const db = initializeFirestore(app, {});
    connectFirestoreEmulator(db, "127.0.0.1", 8080);
    const storage = getStorage(app);
    connectStorageEmulator(storage, "127.0.0.1", 9199);
    const rtdb = getDatabase(app);
    connectDatabaseEmulator(rtdb, "127.0.0.1", 9000);
    const result = { app, auth, db, storage, rtdb };
    clients.push(result);
    return result;
  }
  const owner = client("owner");
  const outsider = client("outsider");
  const guest = client("guest");
  try {
    const { user } = await signInAnonymously(owner.auth);
    await signInAnonymously(outsider.auth);
    const denied = (operation, code) =>
      assert.rejects(operation, (error) => error.code === code);
    await t.test(
      "Firestore owner CRUD/list succeeds; outsider, anonymous and undeclared paths fail",
      async () => {
        const path = `users/${user.uid}/data/example`;
        await setDoc(doc(owner.db, path), { value: "private" });
        assert.equal(
          (await getDoc(doc(owner.db, path))).data().value,
          "private",
        );
        assert.equal(
          (await getDocs(collection(owner.db, `users/${user.uid}/data`))).size,
          1,
        );
        await denied(getDoc(doc(outsider.db, path)), "permission-denied");
        await denied(
          setDoc(doc(outsider.db, path), { value: "spoof" }),
          "permission-denied",
        );
        await denied(deleteDoc(doc(outsider.db, path)), "permission-denied");
        await denied(getDoc(doc(guest.db, path)), "permission-denied");
        await denied(
          setDoc(doc(owner.db, `users/${user.uid}`), { role: "admin" }),
          "permission-denied",
        );
        await denied(
          setDoc(doc(owner.db, "public/example"), {}),
          "permission-denied",
        );
        await deleteDoc(doc(owner.db, path));
      },
    );
    await t.test(
      "Storage owner CRUD succeeds; outsider/guest, oversized and undeclared writes fail",
      async () => {
        const path = `users/${user.uid}/example.txt`;
        await uploadBytes(
          fileRef(owner.storage, path),
          new Uint8Array([1, 2]),
          { contentType: "application/octet-stream" },
        );
        assert.equal((await getMetadata(fileRef(owner.storage, path))).size, 2);
        await denied(
          getMetadata(fileRef(outsider.storage, path)),
          "storage/unauthorized",
        );
        await denied(
          uploadBytes(fileRef(outsider.storage, path), new Uint8Array([1])),
          "storage/unauthorized",
        );
        await denied(
          deleteObject(fileRef(outsider.storage, path)),
          "storage/unauthorized",
        );
        await denied(
          getMetadata(fileRef(guest.storage, path)),
          "storage/unauthorized",
        );
        await denied(
          uploadBytes(
            fileRef(owner.storage, `users/${user.uid}/large`),
            new Uint8Array(10 * 1024 * 1024 + 1),
          ),
          "storage/unauthorized",
        );
        await denied(
          uploadBytes(
            fileRef(owner.storage, "public/example"),
            new Uint8Array([1]),
          ),
          "storage/unauthorized",
        );
        await deleteObject(fileRef(owner.storage, path));
      },
    );
    await t.test(
      "Realtime Database owner CRUD succeeds; outsider/guest and role escalation fail",
      async () => {
        const path = `users/${user.uid}/data/example`;
        await set(ref(owner.rtdb, path), { value: "private" });
        assert.equal((await get(ref(owner.rtdb, path))).val().value, "private");
        await assert.rejects(
          get(ref(outsider.rtdb, path)),
          /permission_denied|Permission denied/i,
        );
        await assert.rejects(
          set(ref(outsider.rtdb, path), "spoof"),
          /permission_denied/i,
        );
        await assert.rejects(
          get(ref(guest.rtdb, path)),
          /permission_denied|Permission denied/i,
        );
        await assert.rejects(
          set(ref(owner.rtdb, `users/${user.uid}/role`), "admin"),
          /permission_denied/i,
        );
        await remove(ref(owner.rtdb, path));
      },
    );
    await t.test(
      "Signing out removes access to the owner's namespace",
      async () => {
        await signOut(owner.auth);
        await denied(
          setDoc(doc(owner.db, `users/${user.uid}/data/after-signout`), {}),
          "permission-denied",
        );
      },
    );
  } finally {
    await Promise.all(
      clients.map(async ({ app, auth, rtdb }) => {
        goOffline(rtdb);
        if (auth.currentUser) await signOut(auth);
        await deleteApp(app);
      }),
    );
  }
});
