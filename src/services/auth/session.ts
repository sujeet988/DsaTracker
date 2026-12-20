import { STORAGE_PREFIX } from "@/services/repositories/local/db";

/** The signed-in user's id for the local mock. A real API would use a token instead. */
const KEY = STORAGE_PREFIX + "session";

export const session = {
  get(): string | null {
    return localStorage.getItem(KEY);
  },
  set(userId: string) {
    localStorage.setItem(KEY, userId);
  },
  clear() {
    localStorage.removeItem(KEY);
  },
};
