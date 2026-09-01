import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll } from "vitest";

// MSW server. Add default handlers in test/msw/handlers.ts once it exists;
// override per-test with server.use(...).
// import { server } from "./test/msw/server";
// beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
// afterEach(() => server.resetHandlers());
// afterAll(() => server.close());

beforeAll(() => {});
afterEach(() => {
  cleanup();
});
afterAll(() => {});
