import { cleanup } from "./react-dom";
import { afterEach } from "vitest";

// vitest runs without globals, so testing-library cannot register its own cleanup.
afterEach(() => cleanup());
