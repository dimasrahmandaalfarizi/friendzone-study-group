import { createHash } from "crypto";

export function buildProfileSummary(user: {
  university: string;
  major: string;
  courses?: string[];
  interests?: string[];
  study_mode?: string;
  learning_style?: { time?: string; place?: string; method?: string };
  bio?: string;
}): string {
  return `University: ${user.university}. Major: ${user.major}. Courses: ${(
    user.courses || []
  ).join(", ")}. Interests: ${(user.interests || []).join(
    ", "
  )}. Study Mode: ${user.study_mode || "BOTH"}. Learning Style: ${
    user.learning_style?.time || "FLEXIBLE"
  } time, ${user.learning_style?.place || "CAFE"} environment, ${
    user.learning_style?.method || "DISCUSSION"
  } method. Bio: ${user.bio || ""}`;
}

export function generateFallbackVector(seed: string): number[] {
  const hash = createHash("sha256").update(seed).digest();
  const values = new Array<number>(768);
  let sumSq = 0;

  for (let i = 0; i < 768; i++) {
    const byteVal = hash[i % hash.length];
    const v = (byteVal - 128) / 128;
    values[i] = v;
    sumSq += v * v;
  }

  const norm = Math.sqrt(sumSq);
  if (norm > 0) {
    for (let i = 0; i < 768; i++) {
      values[i] /= norm;
    }
  }
  return values;
}

export async function generateEmbedding(text: string): Promise<number[]> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    return generateFallbackVector(text);
  }

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/text-embedding-004:embedContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "models/text-embedding-004",
          content: { parts: [{ text }] },
        }),
        signal: AbortSignal.timeout(8000),
      }
    );
    if (!res.ok) return generateFallbackVector(text);
    const data = await res.json();
    const values = data?.embedding?.values;
    if (Array.isArray(values) && values.length === 768) {
      return values;
    }
    return generateFallbackVector(text);
  } catch {
    return generateFallbackVector(text);
  }
}

export function cosineScore(
  a?: number[],
  b?: number[],
  overlapHint = 0
): number {
  if (!a?.length || !b?.length || a.length !== b.length) {
    return Math.min(99, Math.max(72, 78 + overlapHint * 5));
  }
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  const sim = denom > 0 ? dot / denom : 0.75;
  const raw = Math.round(((sim + 1) / 2) * 35 + 62 + overlapHint * 3);
  return Math.min(99, Math.max(55, raw));
}
