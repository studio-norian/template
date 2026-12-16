import type { CSSProperties } from "react";

/** Providerless root recovery styles; kept outside JSX in a .style module. */
export const globalErrorStyles = {
  body: {
    margin: 0,
    background: "#f8fafc",
    color: "#172033",
    fontFamily: "system-ui, sans-serif",
  },
  main: {
    maxWidth: "40rem",
    margin: "10vh auto",
    padding: "2rem",
  },
  button: {
    padding: "0.75rem 1rem",
    font: "inherit",
    cursor: "pointer",
  },
} satisfies Record<string, CSSProperties>;
