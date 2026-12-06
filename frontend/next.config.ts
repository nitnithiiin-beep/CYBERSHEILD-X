import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

function isPublicSupabaseKey(key: string): boolean {
  if (/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) return true;

  const jwt = /^[A-Za-z0-9_-]+\.([A-Za-z0-9_-]+)\.[A-Za-z0-9_-]+$/.exec(key);
  if (!jwt) return false;

  try {
    const claims: unknown = JSON.parse(Buffer.from(jwt[1], "base64url").toString("utf8"));
    return typeof claims === "object" && claims !== null &&
      "role" in claims && claims.role === "anon";
  } catch {
    return false;
  }
}

export default function config(phase: string): NextConfig {
  if (phase !== PHASE_PRODUCTION_BUILD) return nextConfig;

  const projectUrl = URL.parse(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "");
  const hasPublicUrl = projectUrl?.protocol === "https:" && !projectUrl.username &&
    !projectUrl.password && projectUrl.pathname === "/" && !projectUrl.search && !projectUrl.hash;
  const hasPublicKey = isPublicSupabaseKey(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "");

  if (hasPublicUrl && hasPublicKey) return nextConfig;

  if (process.env.CONTEXT === "deploy-preview") {
    return {
      ...nextConfig,
      env: {
        ...nextConfig.env,
        NEXT_PUBLIC_SUPABASE_URL: "",
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
      },
    };
  }

  if (!hasPublicUrl) {
    throw new Error("Set NEXT_PUBLIC_SUPABASE_URL to the public HTTPS origin of your Supabase project.");
  }

  throw new Error("Set NEXT_PUBLIC_SUPABASE_ANON_KEY to a Supabase publishable or anon key, never a secret or service-role key.");
}
