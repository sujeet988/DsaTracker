import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";

// jsdom has no matchMedia; react-bootstrap uses it for the mobile drawer.
if (!window.matchMedia) {
  window.matchMedia = (query: string) =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }) as MediaQueryList;
}

afterEach(() => localStorage.clear());
