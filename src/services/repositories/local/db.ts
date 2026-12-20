import { appConfig } from "@/config/app";
import coursesSeed from "@/data/courses.json";
import itemsSeed from "@/data/items.json";
import modulesSeed from "@/data/modules.json";
import plansSeed from "@/data/plans.json";
import progressSeed from "@/data/progress.json";
import quizzesSeed from "@/data/quizzes.json";
import subjectsSeed from "@/data/subjects.json";
import usersSeed from "@/data/users.json";
import { daysAgoISO } from "@/core/dates";
import type {
  Course,
  Item,
  ItemProgress,
  Module,
  Plan,
  Quiz,
  QuizAttempt,
  Subject,
  Subscription,
  User,
} from "@/types";

/** Stored user record. Passwords are kept in plain text ONLY because this is a local mock. */
export type StoredUser = User & { password?: string };

export interface Tables {
  subjects: Subject[];
  courses: Course[];
  modules: Module[];
  items: Item[];
  progress: ItemProgress[];
  quizzes: Quiz[];
  attempts: QuizAttempt[];
  plans: Plan[];
  subscriptions: Subscription[];
  users: StoredUser[];
}

export const STORAGE_PREFIX = "dsa:v1:";

type SeedProgress = Omit<ItemProgress, "solvedAt" | "updatedAt"> & { daysAgo?: number };

function seed(): Tables {
  const now = new Date();
  return {
    subjects: subjectsSeed as Subject[],
    courses: coursesSeed as Course[],
    modules: modulesSeed as Module[],
    items: itemsSeed as Item[],
    progress: (progressSeed as SeedProgress[]).map(({ daysAgo, ...p }) => ({
      ...p,
      solvedAt: p.status === "solved" && daysAgo !== undefined ? daysAgoISO(daysAgo, now) : undefined,
      updatedAt: daysAgoISO(daysAgo ?? 3, now),
    })),
    quizzes: quizzesSeed as Quiz[],
    attempts: [],
    plans: plansSeed as Plan[],
    subscriptions: [],
    users: usersSeed as StoredUser[],
  };
}

function key(name: keyof Tables) {
  return STORAGE_PREFIX + name;
}

export function read<K extends keyof Tables>(name: K): Tables[K] {
  const raw = localStorage.getItem(key(name));
  if (raw) {
    try {
      const saved = JSON.parse(raw) as Tables[K];
      return name === "users" ? (withSeedUsers(saved as StoredUser[]) as Tables[K]) : saved;
    } catch {
      /* fall through and reseed this table */
    }
  }
  const data = seed()[name];
  write(name, data);
  return data;
}

/** Demo accounts added to the seed later still show up in browsers that already saved data. */
function withSeedUsers(saved: StoredUser[]): StoredUser[] {
  const have = new Set(saved.map((u) => u.id));
  const missing = (usersSeed as StoredUser[]).filter((u) => !have.has(u.id));
  return missing.length ? [...saved, ...missing] : saved;
}

export function write<K extends keyof Tables>(name: K, data: Tables[K]): void {
  localStorage.setItem(key(name), JSON.stringify(data));
}

export function resetAll(): void {
  Object.keys(localStorage)
    .filter((k) => k.startsWith(STORAGE_PREFIX) && !k.endsWith("session") && !k.endsWith("theme"))
    .forEach((k) => localStorage.removeItem(k));
}

/** Simulated network latency so loading states are visible. Off in tests. */
export function delay(ms: number = appConfig.defaults.simulatedLatencyMs): Promise<void> {
  if (import.meta.env.MODE === "test") return Promise.resolve();
  return new Promise((r) => setTimeout(r, ms));
}

export function newId(prefix: string): string {
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${rand}`;
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function publicUser(u: StoredUser): User {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password, ...rest } = u;
  return rest;
}
