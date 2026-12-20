import { appConfig } from "@/config/app";
import type { AuthService } from "./auth/AuthService";
import { MockAuthService } from "./auth/MockAuthService";
import { SupabaseAuthService } from "./auth/SupabaseAuthService";
import type { Repositories } from "./repositories/interfaces";
import { localRepositories } from "./repositories/local";
import { remoteRepositories } from "./repositories/remote";
import { createSupabaseRepositories } from "./repositories/supabase";
import { createSupabaseClient } from "./supabase/client";

/**
 * The one place that decides where data and sign-in come from (VITE_BACKEND):
 *  local    browser demo (localStorage, mock login)
 *  supabase real accounts, Google sign-in and a hosted database
 *  rest     our own REST API (sign-in still mock until built)
 */
function build(): { repos: Repositories; authService: AuthService } {
  switch (appConfig.features.backend) {
    case "supabase": {
      const client = createSupabaseClient();
      return { repos: createSupabaseRepositories(client), authService: new SupabaseAuthService(client) };
    }
    case "rest":
      // TODO(extension): add an ApiAuthService when the REST API has real sign-in.
      return { repos: remoteRepositories, authService: new MockAuthService() };
    default:
      return { repos: localRepositories, authService: new MockAuthService() };
  }
}

export const { repos, authService } = build();

export const DEMO_MODE = appConfig.features.demoMode && repos.demo !== null;
