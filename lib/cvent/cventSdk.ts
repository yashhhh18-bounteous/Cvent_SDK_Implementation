import "server-only";

import { CventSDK } from "@cvent/sdk";
import * as cventErrors from "@cvent/sdk/models/errors";

const CVENT_SERVER_INDEX_BY_URL: Record<string, number> = {
  "https://api-platform.cvent.com/ea": 0,
  "https://api-platform-eur.cvent.com/ea": 1,
};

const missingConfigKeys = ["CVENT_BASE_URL", "CVENT_CLIENT_ID", "CVENT_CLIENT_SECRET"].filter(
  (key) => !process.env[key]?.trim(),
);

function normalizeCventBaseUrl(value?: string): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed.replace(/\/+$/, "") : undefined;
}

function getCventServerOptions(baseUrl?: string): { serverIdx?: number; serverURL?: string } {
  if (!baseUrl) {
    return {};
  }

  const serverIdx = CVENT_SERVER_INDEX_BY_URL[baseUrl];
  return typeof serverIdx === "number" ? { serverIdx } : { serverURL: baseUrl };
}

function parseScopes(value?: string): string[] {
  if (!value?.trim()) {
    return [];
  }

  return value
    .split(/[\s,]+/)
    .map((scope) => scope.trim())
    .filter(Boolean);
}

const cventBaseUrl = normalizeCventBaseUrl(process.env.CVENT_BASE_URL);

export const cventSDK = new CventSDK({
  ...getCventServerOptions(cventBaseUrl),
  retryConfig: {
    strategy: "backoff",
    backoff: {
      initialInterval: 500,
      maxInterval: 10000,
      exponent: 1.5,
      maxElapsedTime: 30000,
    },
    retryConnectionErrors: true,
  },
  security: {
    oAuth2ClientCredentials: {
      clientID: process.env.CVENT_CLIENT_ID ?? "",
      clientSecret: process.env.CVENT_CLIENT_SECRET ?? "",
      tokenURL: cventBaseUrl ? `${cventBaseUrl}/oauth2/token` : "",
      scopes: parseScopes(process.env.CVENT_SCOPES),
    },
  },
});

export interface CventErrorDetails {
  statusCode?: number;
  message: string;
  payload?: unknown;
}

export function ensureCventSdkConfig(): void {
  if (missingConfigKeys.length) {
    throw new Error(`Missing required Cvent configuration: ${missingConfigKeys.join(", ")}`);
  }
}

function safeParseJson(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

export function getCventErrorDetails(error: unknown, fallback = "Cvent request failed"): CventErrorDetails {
  if (error instanceof cventErrors.ErrorResponse) {
    return {
      statusCode: error.statusCode,
      message: error.data$.message,
      payload: error.data$,
    };
  }

  if (error instanceof cventErrors.CventSDKError) {
    return {
      statusCode: error.statusCode,
      message: error.message || fallback,
      payload: safeParseJson(error.body),
    };
  }

  if (error instanceof Error) {
    return { message: error.message || fallback };
  }

  return { message: fallback };
}
