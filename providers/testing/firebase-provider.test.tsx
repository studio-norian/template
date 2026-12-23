import { act, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { User } from "firebase/auth";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FirebaseProvider, useFirebase } from "../firebase-provider";

const mocks = vi.hoisted(() => ({
  config: vi.fn(),
  client: vi.fn(),
  subscribe: vi.fn(),
  unsubscribe: vi.fn(),
}));
vi.mock("@/lib/firebase/config", () => ({ readFirebaseConfig: mocks.config }));
vi.mock("@/lib/firebase/client", () => ({ getFirebaseClient: mocks.client }));
vi.mock("firebase/auth", () => ({ onIdTokenChanged: mocks.subscribe }));

function Consumer() {
  const { status, user, error } = useFirebase();
  return (
    <div>
      {status}:{user?.uid ?? "none"}:{error?.message}
    </div>
  );
}

function mount() {
  const queryClient = new QueryClient();
  return {
    queryClient,
    ...render(
      <QueryClientProvider client={queryClient}>
        <FirebaseProvider>
          <Consumer />
        </FirebaseProvider>
      </QueryClientProvider>,
    ),
  };
}

afterEach(() => {
  vi.unstubAllEnvs();
});
beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_FIREBASE_ENABLED", "true");
  mocks.config.mockReturnValue({});
  mocks.client.mockResolvedValue({ auth: {} });
  mocks.subscribe.mockReturnValue(mocks.unsubscribe);
});

describe("Firebase session provider", () => {
  it("does not load SDK services when disabled", async () => {
    mocks.config.mockReturnValue(null);
    mount();
    await screen.findByText("disabled:none:");
    expect(mocks.client).not.toHaveBeenCalled();
  });

  it("exposes failures without breaking the rest of the app", async () => {
    mocks.config.mockImplementation(() => {
      throw new Error("missing apiKey");
    });
    mount();
    await screen.findByText("error:none:missing apiKey");
  });

  it("clears private queries on token failure and ignores errors after disposal", async () => {
    const { queryClient, unmount } = mount();
    await waitFor(() => expect(mocks.subscribe).toHaveBeenCalledOnce());
    const fail = mocks.subscribe.mock.calls[0][2];
    const key = ["firebase", "private"];
    queryClient.setQueryData(key, "cached");
    act(() => fail(new Error("expired")));
    await screen.findByText("error:none:expired");
    expect(queryClient.getQueryData(key)).toBeUndefined();
    unmount();
    queryClient.setQueryData(key, "new session");
    act(() => fail(new Error("late")));
    expect(queryClient.getQueryData(key)).toBe("new session");
  });

  it("resolves auth, removes private queries on account changes and ignores late events", async () => {
    const { queryClient, unmount } = mount();
    await waitFor(() => expect(mocks.subscribe).toHaveBeenCalledOnce());
    const onUser = mocks.subscribe.mock.calls[0][1] as (
      user: User | null,
    ) => void;
    act(() => onUser({ uid: "alice" } as User));
    expect(screen.getByText("authenticated:alice:")).toBeInTheDocument();
    queryClient.setQueryData(
      ["firebase", "project", "alice", "private"],
      "secret",
    );
    queryClient.setQueryData(["public"], "retained");
    act(() => onUser({ uid: "alice" } as User));
    expect(
      queryClient.getQueryData(["firebase", "project", "alice", "private"]),
    ).toBe("secret");
    act(() => onUser({ uid: "bob" } as User));
    expect(screen.getByText("authenticated:bob:")).toBeInTheDocument();
    expect(
      queryClient.getQueryData(["firebase", "project", "alice", "private"]),
    ).toBeUndefined();
    expect(queryClient.getQueryData(["public"])).toBe("retained");
    act(() => onUser(null));
    expect(screen.getByText("unauthenticated:none:")).toBeInTheDocument();
    unmount();
    expect(mocks.unsubscribe).toHaveBeenCalledOnce();
    act(() => onUser({ uid: "late" } as User));
    expect(
      queryClient.getQueryCache().findAll({ queryKey: ["firebase"] }),
    ).toHaveLength(0);
  });

  it("does not subscribe when initialization finishes after unmount", async () => {
    let resolve!: (value: { auth: object }) => void;
    mocks.client.mockReturnValue(
      new Promise((done) => {
        resolve = done;
      }),
    );
    const { unmount } = mount();
    unmount();
    await act(async () => {
      resolve({ auth: {} });
    });
    expect(mocks.subscribe).not.toHaveBeenCalled();
  });
});

it("normalizes unknown errors and ignores late failures after teardown", async () => {
  mocks.client.mockRejectedValueOnce("offline");
  const first = mount();
  expect(
    await screen.findByText(/Firebase initialization failed/),
  ).toBeInTheDocument();
  first.unmount();
  let reject!: (reason: Error) => void;
  mocks.client.mockReturnValueOnce(
    new Promise((_, fail) => {
      reject = fail;
    }),
  );
  const second = mount();
  await waitFor(() => expect(mocks.client).toHaveBeenCalledTimes(2));
  second.unmount();
  await act(async () => reject(Error("late")));
  expect(second.queryClient.getQueryCache().getAll()).toHaveLength(0);
});
