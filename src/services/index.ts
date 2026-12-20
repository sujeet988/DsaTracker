import { appConfig } from "@/config/app";
import type { AuthService } from "./auth/AuthService";
import { MockAuthService } from "./auth/MockAuthService";
import type { Repositories } from "./repositories/interfaces";
import { localRepositories } from "./repositories/local";
import { remoteRepositories } from "./repositories/remote";

/** The one place that decides where data comes from: REST API when VITE_USE_API=true, else localStorage. */
export const repos: Repositories = appConfig.features.useApi ? remoteRepositories : localRepositories;

// TODO(extension): when useApi is true, use a real AuthService (Firebase, Supabase or our own API).
export const authService: AuthService = new MockAuthService();

export const DEMO_MODE = appConfig.features.demoMode && repos.demo !== null;
