"use client";

import { useEffect } from "react";
import { messages, defaultLanguage } from "@/config/languages";
import "@/styles/tokens.css";
import globalErrorStyles from "./global-error.module.css";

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
    <html lang={defaultLanguage}>
      <head>
        <title>{messages.error.title}</title>
      </head>
      <body className={globalErrorStyles.body}>
        <main className={globalErrorStyles.main}>
          <h1>{messages.error.title}</h1>
          <p>{messages.error.description}</p>
          <button
            type="button"
            onClick={reset}
            className={globalErrorStyles.button}
          >
            {messages.common.retry}
          </button>
          <p>
            {/* A full navigation also restarts failed provider initialization. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/">{messages.notFound.backHome}</a>
          </p>
        </main>
      </body>
    </html>
  );
}
