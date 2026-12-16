"use client";

import { useEffect } from "react";
import en from "@/lib/i18n/locales/en/common.json";
import { globalErrorStyles } from "./global-error.style";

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
      <body style={globalErrorStyles.body}>
        <main style={globalErrorStyles.main}>
          <h1>{en.error.title}</h1>
          <p>{en.error.description}</p>
          <button
            type="button"
            onClick={reset}
            style={globalErrorStyles.button}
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
