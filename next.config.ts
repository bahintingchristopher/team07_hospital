// next.config.ts
import type { NextConfig } from "next";

const extraDevOrigins = (process.env.ALLOWED_DEV_ORIGINS ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const devPort = process.env.PORT ?? "3000";

/**
 * GitHub Codespaces forwards the dev server through a different host than the
 * one the browser uses. Depending on how it is opened, the browser's Origin is
 * either the forwarded URL (my-codespace-3000.app.github.dev) or localhost:3000
 * (VS Code desktop port forwarding), and Next.js blocks Server Actions when the
 * two hosts differ. These variables exist only inside a Codespace, never on
 * Vercel, so production keeps the default same-origin check.
 */
const isCodespace = Boolean(
  process.env.CODESPACE_NAME &&
    process.env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN,
);

const codespaceHost = isCodespace
  ? `${process.env.CODESPACE_NAME}-${devPort}.${process.env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN}`
  : null;

const codespaceServerActionOrigins = codespaceHost
  ? [codespaceHost, `localhost:${devPort}`]
  : [];

const allowedDevOrigins = Array.from(
  new Set([
    "192.168.*.*",
    "10.*.*.*",
    "*.local",
    ...extraDevOrigins,
    ...(codespaceHost ? [codespaceHost] : []),
  ]),
);

const nextConfig: NextConfig = {
  /* config options here */
  allowedDevOrigins,
  experimental: {
    agentFeedback: true,
    serverActions: {
      allowedOrigins: codespaceServerActionOrigins,
    },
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

export default nextConfig;