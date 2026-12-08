import "server-only";
import { cache } from "react";
import { io } from "next/cache";

/**
 * The request's "now", for relative dates ("Yesterday"). Read once per request
 * and kept out of prerenders, where reading the clock is an error.
 */
export const getNow = cache(async (): Promise<number> => {
  await io();
  return Date.now();
});
