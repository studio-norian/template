"use client";

import { useEffect } from "react";
import en from "@/lib/i18n/locales/en/common.json";

/** Root recovery must work even when the theme/i18n providers fail. */
export default function GlobalError({
  error,
  reset,
}: {
  error: unknown;
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <head>
        <title>{en.error.title}</title>
      </head>
      <body
        style={{
          margin: 0,
          background: "#f8fafc",
          color: "#172033",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <main
          style={{ maxWidth: "40rem", margin: "10vh auto", padding: "2rem" }}
        >
          <h1>{en.error.title}</h1>
          <p>{en.error.description}</p>
          <button
            type="button"
            onClick={reset}
            style={{
              padding: "0.75rem 1rem",
              font: "inherit",
              cursor: "pointer",
            }}
          >
            {en.common.retry}
          </button>
          <p>
            {/* A full navigation also restarts failed provider initialization. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/">{en.notFound.backHome}</a>
          </p>
        </main>
      </body>
    </html>
  );
}
