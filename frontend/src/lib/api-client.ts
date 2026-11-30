const EXTERNAL_API_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");
const FALLBACK_API_URL = "/api/v1";

let externalDownUntil = 0;

function toFrontendStudyMode(mode?: string): "ONLINE" | "OFFLINE" | "BOTH" {
  const m = (mode || "").toLowerCase();
  if (m === "online") return "ONLINE";
  if (m === "in-person" || m === "offline") return "OFFLINE";
  return "BOTH";
}

function toGoStudyMode(mode?: string): "online" | "in-person" | "hybrid" {
  const m = (mode || "").toUpperCase();
  if (m === "ONLINE") return "online";
  if (m === "OFFLINE") return "in-person";
  return "hybrid";
}

function normalizeGoUser(raw: any) {
  const profile = raw?.profile || {};
  return {
    id: raw?.id || "",
    email: raw?.email || "",
    full_name: raw?.name || "",
    university: profile.university || 'UPN "Veteran" Jawa Timur',
    major: profile.major || "",
    semester: 3,
    avatar_url: raw?.picture || "",
    bio: profile.bio || "",
    study_mode: toFrontendStudyMode(profile.study_mode),
    learning_style: {
      time: "FLEXIBLE" as const,
      place: "CAMPUS" as const,
      method: "POMODORO" as const,
    },
    courses: Array.isArray(profile.target_subjects) ? profile.target_subjects : [],
    interests: [],
    overall_rating: 5.0,
    rating_count: 0,
    created_at: raw?.created_at || new Date().toISOString(),
  };
}

function normalizeGoPeerCard(raw: any) {
  return {
    id: raw?.user_id || "",
    email: "",
    full_name: raw?.name || "",
    university: raw?.university || 'UPN "Veteran" Jawa Timur',
    major: raw?.major || "",
    semester: 3,
    avatar_url: raw?.picture || "",
    bio: raw?.bio || "",
    study_mode: toFrontendStudyMode(raw?.study_mode),
    learning_style: {
      time: "FLEXIBLE" as const,
      place: "CAMPUS" as const,
      method: "POMODORO" as const,
    },
    courses: Array.isArray(raw?.target_subjects) ? raw.target_subjects : [],
    interests: [],
    overall_rating: 4.9,
    rating_count: 12,
    created_at: new Date().toISOString(),
    match_score: Math.round(Number(raw?.compatibility_pct ?? 90)),
  };
}

function normalizeGoMatch(raw: any) {
  return {
    id: raw?.match_id || "",
    workspace_id: raw?.workspace_id || "",
    user_a_id: "",
    user_b_id: raw?.partner_id || "",
    user_b: {
      id: raw?.partner_id || "",
      email: "",
      full_name: raw?.partner_name || "Partner Belajar",
      university: raw?.university || 'UPN "Veteran" Jawa Timur',
      major: raw?.major || "",
      semester: 3,
      avatar_url: raw?.picture || "",
      study_mode: "BOTH" as const,
      learning_style: {
        time: "FLEXIBLE" as const,
        place: "CAMPUS" as const,
        method: "POMODORO" as const,
      },
      courses: [],
      interests: [],
      overall_rating: 5.0,
      rating_count: 0,
      created_at: raw?.matched_at || new Date().toISOString(),
    },
    match_score: 94,
    current_streak: 5,
    status: "ACTIVE" as const,
    created_at: raw?.matched_at || new Date().toISOString(),
  };
}

export class APIClient {
  public static hasExternalGoBackend(): boolean {
    return Boolean(EXTERNAL_API_URL) && !EXTERNAL_API_URL.startsWith("/");
  }

  public static getGoogleLoginUrl(): string {
    return `${EXTERNAL_API_URL}/auth/google/login`;
  }

  public static getToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("friendzone_token");
  }

  public static setToken(token: string) {
    if (typeof window !== "undefined") {
      localStorage.setItem("friendzone_token", token);
    }
  }

  public static clearToken() {
    if (typeof window !== "undefined") {
      localStorage.removeItem("friendzone_token");
    }
  }

  private static async fetchGo(
    path: string,
    options: RequestInit = {},
    timeoutMs = 3000
  ): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(`${EXTERNAL_API_URL}${path}`, {
        ...options,
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          ...(options.headers as Record<string, string>),
        },
        signal: options.signal || controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  }

  private static async executeFallbackFetch(
    endpoint: string,
    options: RequestInit,
    timeoutMs = 8000
  ): Promise<Response> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(`${FALLBACK_API_URL}${endpoint}`, {
        ...options,
        headers,
        signal: options.signal || controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  }

  private static async tryGoBackend<T>(
    endpoint: string,
    options: RequestInit
  ): Promise<{ handled: boolean; data?: T }> {
    if (!this.hasExternalGoBackend() || Date.now() <= externalDownUntil) {
      return { handled: false };
    }

    const method = (options.method || "GET").toUpperCase();
    const parsedBody =
      typeof options.body === "string" ? JSON.parse(options.body) : undefined;

    try {
      // 1. Profile GET / PUT
      if (endpoint === "/profile/me" && method === "GET") {
        const res = await this.fetchGo("/api/profile", { method: "GET" });
        if (res.status === 401) throw new Error("Sesi Google belum aktif");
        if (!res.ok) throw new Error(await res.text());
        const json = await res.json();
        return { handled: true, data: normalizeGoUser(json) as T };
      }

      if (endpoint === "/profile/me" && method === "PUT" && parsedBody) {
        if (parsedBody.full_name !== undefined || parsedBody.avatar_url !== undefined) {
          const patchRes = await this.fetchGo("/api/profile", {
            method: "PATCH",
            body: JSON.stringify({
              ...(parsedBody.full_name !== undefined ? { name: parsedBody.full_name } : {}),
              ...(parsedBody.avatar_url !== undefined ? { picture: parsedBody.avatar_url } : {}),
            }),
          });
          if (!patchRes.ok) throw new Error(await patchRes.text());
        }

        if (
          parsedBody.university !== undefined ||
          parsedBody.major !== undefined ||
          parsedBody.courses !== undefined ||
          parsedBody.study_mode !== undefined ||
          parsedBody.bio !== undefined
        ) {
          const acadRes = await this.fetchGo("/api/profile/academic", {
            method: "PUT",
            body: JSON.stringify({
              university: parsedBody.university || 'UPN "Veteran" Jawa Timur',
              major: parsedBody.major || "Informatika",
              target_subjects: parsedBody.courses || [],
              study_mode: toGoStudyMode(parsedBody.study_mode),
              bio: parsedBody.bio || "",
            }),
          });
          if (!acadRes.ok) throw new Error(await acadRes.text());
        }

        const refreshed = await this.fetchGo("/api/profile", { method: "GET" });
        if (!refreshed.ok) throw new Error(await refreshed.text());
        return { handled: true, data: normalizeGoUser(await refreshed.json()) as T };
      }

      // 2. Discovery
      if (endpoint.startsWith("/discovery/candidates") && method === "GET") {
        const res = await this.fetchGo("/api/discover?scope=all", { method: "GET" });
        if (!res.ok) throw new Error(await res.text());
        const arr = await res.json();
        const normalized = Array.isArray(arr) ? arr.map(normalizeGoPeerCard) : [];
        return { handled: true, data: normalized as T };
      }

      // 3. Swipes
      if (endpoint === "/discovery/swipe" && method === "POST" && parsedBody) {
        const res = await this.fetchGo("/api/swipes", {
          method: "POST",
          body: JSON.stringify({
            target_user_id: parsedBody.target_id || parsedBody.target_user_id,
            direction: parsedBody.direction === "LIKE" || parsedBody.direction === "right" ? "right" : "left",
          }),
        });
        if (!res.ok) throw new Error(await res.text());
        return { handled: true, data: (await res.json()) as T };
      }

      // 4. Mutual Matches
      if (endpoint === "/matches" && method === "GET") {
        const res = await this.fetchGo("/api/matches", { method: "GET" });
        if (!res.ok) throw new Error(await res.text());
        const arr = await res.json();
        const normalized = Array.isArray(arr) ? arr.map(normalizeGoMatch) : [];
        return { handled: true, data: normalized as T };
      }

      return { handled: false };
    } catch (err: any) {
      // Network error -> briefly bypass external Go backend and use Next.js fallback
      if (err?.name === "AbortError" || err instanceof TypeError) {
        externalDownUntil = Date.now() + 15000;
        return { handled: false };
      }
      throw err;
    }
  }

  public static async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const goResult = await this.tryGoBackend<T>(endpoint, options);
    if (goResult.handled) {
      return goResult.data as T;
    }

    const response = await this.executeFallbackFetch(endpoint, options, 8000);
    const text = await response.text();
    let data: any = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      throw new Error("Respons server tidak valid");
    }

    if (!response.ok || !data?.success) {
      throw new Error(data?.error || "Terjadi kesalahan pada server");
    }

    return data.data as T;
  }

  public static get<T>(endpoint: string) {
    return this.request<T>(endpoint, { method: "GET" });
  }

  public static post<T>(endpoint: string, body?: unknown) {
    return this.request<T>(endpoint, {
      method: "POST",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  }

  public static put<T>(endpoint: string, body?: unknown) {
    return this.request<T>(endpoint, {
      method: "PUT",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  }

  public static async logout(): Promise<void> {
    this.clearToken();
    if (this.hasExternalGoBackend()) {
      try {
        await this.fetchGo("/auth/logout", { method: "POST" });
      } catch {
        // Ignore network errors on logout
      }
    }
  }

  public static async loginDemoAccount(): Promise<{ token: string; user: any }> {
    const resp = await this.post<{ token: string; user: any }>("/auth/google", {
      email: "demo.student@kampus.id",
      name: "Dimas Rahmanda",
      avatar_url: "",
    });
    this.setToken(resp.token);
    return resp;
  }
}
