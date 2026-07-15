/**
 * Desktop build runs in LOCAL_MODE=1: one machine = one notebook, no login.
 * The web build leaves this unset and keeps full Auth.js register/login.
 */
export const IS_LOCAL = process.env.LOCAL_MODE === "1";

/** Fixed id of the single local user seeded on first desktop launch. */
export const LOCAL_USER_ID = 1;
