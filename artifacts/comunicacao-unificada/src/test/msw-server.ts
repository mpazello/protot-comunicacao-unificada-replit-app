import { setupServer } from "msw/node";
import { handlers } from "./msw-handlers";

/**
 * A single MSW Node server instance shared across all test suites.
 * Started / stopped in src/test/setup.ts via beforeAll / afterAll.
 */
export const server = setupServer(...handlers);
