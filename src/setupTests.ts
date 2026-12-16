// Adds custom jest-dom matchers for asserting on DOM nodes.
// Allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// Learn more: https://github.com/testing-library/jest-dom
import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

// @testing-library/react's asyncWrapper only advances fake timers when it
// detects Jest's `jest` global. Vitest runs the same @sinonjs/fake-timers
// engine (which attaches `.clock` to the faked setTimeout), so expose a
// minimal `jest` shim forwarding to Vitest's timer API. Without it, every
// @testing-library/user-event call hangs under `vi.useFakeTimers()`.
declare global {
  // eslint-disable-next-line no-var
  var jest: { advanceTimersByTime: (ms: number) => void } | undefined;
}

if (typeof globalThis.jest === "undefined") {
  globalThis.jest = {
    advanceTimersByTime: (ms: number) => {
      vi.advanceTimersByTime(ms);
    },
  };
}
