import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { googleLoginUser } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const errorParam = url.searchParams.get("error");

  const loginPageUrl = new URL("/login", url.origin);

  if (errorParam) {
    loginPageUrl.searchParams.set("oauth_error", errorParam);
    return NextResponse.redirect(loginPageUrl.toString());
  }

  const cookieStore = cookies();
  const savedState = cookieStore.get("fz_oauth_state")?.value;
  const verifier = cookieStore.get("fz_oauth_verifier")?.value;

  if (!code || !state || !savedState || state !== savedState || !verifier) {
    loginPageUrl.searchParams.set("oauth_error", "state_mismatch");
    return NextResponse.redirect(loginPageUrl.toString());
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    loginPageUrl.searchParams.set("oauth_error", "missing_google_credentials");
    return NextResponse.redirect(loginPageUrl.toString());
  }

  const redirectUri =
    process.env.GOOGLE_NEXT_REDIRECT_URI ||
    `${url.origin}/api/auth/google/callback`;

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
        code_verifier: verifier,
      }),
    });

    if (!tokenRes.ok) {
      loginPageUrl.searchParams.set("oauth_error", "token_exchange_failed");
      return NextResponse.redirect(loginPageUrl.toString());
    }

    const tokenJson = await tokenRes.json();
    const userInfoRes = await fetch(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenJson.access_token}` },
      }
    );

    if (!userInfoRes.ok) {
      loginPageUrl.searchParams.set("oauth_error", "userinfo_failed");
      return NextResponse.redirect(loginPageUrl.toString());
    }

    const profile = await userInfoRes.json();
    const authResp = await googleLoginUser({
      email: profile.email,
      name: profile.name || profile.email.split("@")[0],
      avatar_url: "",
    });

    loginPageUrl.searchParams.set("oauth_token", authResp.token);
    const res = NextResponse.redirect(loginPageUrl.toString());
    res.cookies.delete("fz_oauth_state");
    res.cookies.delete("fz_oauth_verifier");
    return res;
  } catch {
    loginPageUrl.searchParams.set("oauth_error", "oauth_exception");
    return NextResponse.redirect(loginPageUrl.toString());
  }
}
