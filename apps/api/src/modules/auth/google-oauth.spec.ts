import { describe, expect, it } from "vitest";
import { buildAuthorizeUrl } from "./google-oauth.js";

describe("buildAuthorizeUrl", () => {
  it("asks Google for the user's email and profile with the state", () => {
    const url = new URL(
      buildAuthorizeUrl(
        { clientId: "id", clientSecret: "secret", redirectUri: "http://localhost:3001/cb" },
        "abc",
      ),
    );

    expect(url.origin + url.pathname).toBe("https://accounts.google.com/o/oauth2/v2/auth");
    expect(url.searchParams.get("state")).toBe("abc");
    expect(url.searchParams.get("scope")).toBe("openid email profile");
    expect(url.searchParams.get("redirect_uri")).toBe("http://localhost:3001/cb");
    expect(url.searchParams.get("client_secret")).toBeNull();
  });
});
