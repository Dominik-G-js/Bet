import type { PandaMatch, PandaResponse } from "@/lib/pandascore/types";

export class PandaScoreError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly rateLimitRemaining: number | null
  ) {
    super(message);
  }
}

const BASE_URL = "https://api.pandascore.co";

function getToken() {
  const token = process.env.PANDASCORE_TOKEN;
  if (!token || token === "replace_me_with_real_token") return null;
  return token;
}

export function hasPandaScoreToken() {
  return getToken() !== null;
}

function readIntHeader(headers: Headers, names: string[]) {
  for (const name of names) {
    const value = headers.get(name);
    if (value) {
      const parsed = Number.parseInt(value, 10);
      return Number.isFinite(parsed) ? parsed : null;
    }
  }
  return null;
}

async function pandaFetch<T>(path: string, params: Record<string, string | number> = {}): Promise<PandaResponse<T>> {
  const token = getToken();
  if (!token) {
    throw new PandaScoreError("PandaScore token is not configured.", 401, null);
  }

  const url = new URL(path, BASE_URL);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, String(value));
  }

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json"
    },
    next: { revalidate: 120 }
  });

  const rateLimitRemaining = readIntHeader(response.headers, [
    "X-RateLimit-Remaining",
    "RateLimit-Remaining"
  ]);

  if (!response.ok) {
    throw new PandaScoreError(`PandaScore request failed with status ${response.status}.`, response.status, rateLimitRemaining);
  }

  return {
    data: (await response.json()) as T,
    meta: {
      rateLimitRemaining,
      currentPage: readIntHeader(response.headers, ["X-Page"]),
      totalPages: readIntHeader(response.headers, ["X-Total-Pages"])
    }
  };
}

export async function fetchUpcomingLolMatches(page = 1) {
  return pandaFetch<PandaMatch[]>("/lol/matches/upcoming", {
    "page[size]": 50,
    "page[number]": page,
    sort: "scheduled_at"
  });
}

export async function fetchRunningLolMatches(page = 1) {
  return pandaFetch<PandaMatch[]>("/lol/matches/running", {
    "page[size]": 50,
    "page[number]": page
  });
}

export async function fetchPastLolMatches(page = 1) {
  return pandaFetch<PandaMatch[]>("/lol/matches/past", {
    "page[size]": 50,
    "page[number]": page,
    sort: "-scheduled_at"
  });
}

export async function fetchPandaMatch(idOrSlug: string) {
  return pandaFetch<PandaMatch>(`/matches/${encodeURIComponent(idOrSlug)}`);
}
