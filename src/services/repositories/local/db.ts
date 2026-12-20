import { appConfig } from "@/config/app";
import { localAdmin } from "@/config/demo";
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
    users: withSeedUsers([]),
  };
}

function key(name: keyof Tables) {
  return STORAGE_PREFIX + name;
}

/** Bump this when the seed data gains new records (courses, patterns, questions...). */
const SEED_VERSION = "2";
const CONTENT_TABLES = ["subjects", "courses", "modules", "items", "quizzes", "plans"] as const;

/**
 * Browsers that already saved data get the new seed records once, without losing their own edits.
 * Saved values win over seed values; only missing records and missing fields are filled in.
 */
function upgradeSeed(): void {
  const versionKey = STORAGE_PREFIX + "seed-version";
  if (localStorage.getItem(versionKey) === SEED_VERSION) return;
  const fresh = seed();
  for (const name of CONTENT_TABLES) {
    const raw = localStorage.getItem(key(name));
    if (!raw) continue; // nothing saved yet, so the first read seeds the whole table
    const saved = JSON.parse(raw) as { id: string }[];
    const seedRows = fresh[name] as { id: string }[];
    const savedById = new Map(saved.map((row) => [row.id, row]));
    const merged = seedRows.map((row) => ({ ...row, ...savedById.get(row.id) }));
    const extra = saved.filter((row) => !seedRows.some((s) => s.id === row.id));
    // Keep the seed order for known rows, then rows added by the user.
    write(name, [...merged, ...extra] as never);
  }
  localStorage.setItem(versionKey, SEED_VERSION);
}

export function read<K extends keyof Tables>(name: K): Tables[K] {
  upgradeSeed();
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

const LOCAL_ADMIN_ID = "user-local-admin";

/** The admin from .env.local, as a stored user. Undefined when it is not configured. */
function localAdminUser(): StoredUser | undefined {
  if (!localAdmin) return undefined;
  return {
    id: LOCAL_ADMIN_ID,
    email: localAdmin.email,
    name: localAdmin.name,
    role: "admin",
    provider: "password",
    monthlyGoal: appConfig.defaults.monthlyGoal,
    createdAt: new Date().toISOString(),
    password: localAdmin.password,
  };
}

/**
 * Demo accounts added to the seed later still show up in browsers that already saved data.
 * The .env.local admin is always refreshed, so changing its password there takes effect.
 */
function withSeedUsers(saved: StoredUser[]): StoredUser[] {
  const have = new Set(saved.map((u) => u.id));
  const missing = (usersSeed as StoredUser[]).filter((u) => !have.has(u.id));
  const admin = localAdminUser();
  const kept = admin ? saved.filter((u) => u.id !== LOCAL_ADMIN_ID) : saved;
  const previous = saved.find((u) => u.id === LOCAL_ADMIN_ID);
  const refreshed = admin ? [{ ...admin, createdAt: previous?.createdAt ?? admin.createdAt }] : [];
  return [...kept, ...missing, ...refreshed];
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
