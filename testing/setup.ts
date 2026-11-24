import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
});

// jsdom has no layout engine. These deterministic shims enable component tests,
// not assertions about real media queries, scrolling or element measurements.
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string): MediaQueryList => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(() => true),
  }),
});

globalThis.ResizeObserver = class {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
};
HTMLElement.prototype.scrollIntoView = vi.fn();

// Autosizing textareas subscribe to font loading; jsdom has no FontFaceSet.
Object.defineProperty(document, "fonts", {
  configurable: true,
  value: new EventTarget(),
});
