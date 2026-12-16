import { describe, expect, it } from "vitest";
import { LOGO_CONTENT_ID, buildLoginEmail } from "./login-email.js";

const input = {
  name: "<Sam>",
  link: "http://localhost:3001/auth/verify?token=abc",
  code: "012345",
};

describe("buildLoginEmail", () => {
  it("shows the code, the link and the embedded logo", () => {
    const email = buildLoginEmail(input);

    expect(email.subject).toContain("012345");
    expect(email.text).toContain(input.link);
    expect(email.html).toContain("012345");
    expect(email.html).toContain(`cid:${LOGO_CONTENT_ID}`);
  });

  it("escapes the name", () => {
    expect(buildLoginEmail(input).html).not.toContain("<Sam>");
  });
});
