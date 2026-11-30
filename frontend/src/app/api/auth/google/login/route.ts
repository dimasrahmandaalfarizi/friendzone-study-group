import { randomBytes, createHash } from "crypto";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function toBase64Url(buf: Buffer) {
  return buf
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

export async function GET(req: Request) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    return NextResponse.json(
      { success: false, error: "GOOGLE_CLIENT_ID belum dikonfigurasi" },
      { status: 500 }
    );
  }

  const url = new URL(req.url);
  const redirectUri =
    process.env.GOOGLE_NEXT_REDIRECT_URI ||
    `${url.origin}/api/auth/google/callback`;

  const state = toBase64Url(randomBytes(24));
  const verifier = toBase64Url(randomBytes(32));
  const challenge = toBase64Url(createHash("sha256").update(verifier).digest());

  const googleAuthUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  googleAuthUrl.searchParams.set("client_id", clientId);
  googleAuthUrl.searchParams.set("redirect_uri", redirectUri);
  googleAuthUrl.searchParams.set("response_type", "code");
  googleAuthUrl.searchParams.set("scope", "openid email profile");
  googleAuthUrl.searchParams.set("state", state);
  googleAuthUrl.searchParams.set("code_challenge", challenge);
  googleAuthUrl.searchParams.set("code_challenge_method", "S256");
  googleAuthUrl.searchParams.set("access_type", "online");
  googleAuthUrl.searchParams.set("prompt", "select_account");

  const res = NextResponse.redirect(googleAuthUrl.toString());
  const isProd = process.env.NODE_ENV === "production";
  res.cookies.set("fz_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/api/auth/google",
    maxAge: 300,
  });
  res.cookies.set("fz_oauth_verifier", verifier, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/api/auth/google",
    maxAge: 300,
  });
  return res;
}
