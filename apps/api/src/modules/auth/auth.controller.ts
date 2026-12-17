import { randomBytes } from "node:crypto";
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { Request, Response } from "express";
import { type AuthUser, RequestLinkSchema, VerifyCodeSchema } from "@yompi/shared";
import { CurrentUser } from "../../common/decorators/current-user.decorator.js";
import { SessionGuard } from "../../common/guards/session.guard.js";
import { buildAuthorizeUrl, fetchGoogleProfile, type GoogleCredentials } from "./google-oauth.js";
import { AuthService, SESSION_COOKIE, SESSION_TTL_DAYS } from "./auth.service.js";

const OAUTH_STATE_COOKIE = "yompi_oauth_state";
const OAUTH_STATE_TTL_MS = 10 * 60_000;

const INVALID_CODE_MESSAGE = "That code is wrong or has expired. Request a new one.";

@Controller("auth")
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService,
  ) {}

  @Post("request-link")
  @HttpCode(202)
  async requestLink(@Body() body: unknown) {
    const parsed = RequestLinkSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.issues.map((issue) => issue.message));
    }
    await this.auth.requestLink(parsed.data);
    return { ok: true };
  }

  @Get("verify")
  async verify(@Query("token") token: string | undefined, @Res() res: Response) {
    const webUrl = this.webUrl();
    const result = token ? await this.auth.verifyLink(token) : null;
    if (!result) return res.redirect(`${webUrl}/join?error=invalid-link`);

    this.setSessionCookie(res, result.sessionToken);
    return res.redirect(`${webUrl}/adventures?welcome=1`);
  }

  @Post("verify-code")
  @HttpCode(200)
  async verifyCode(@Body() body: unknown, @Res({ passthrough: true }) res: Response) {
    const parsed = VerifyCodeSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.issues.map((issue) => issue.message));
    }
    const result = await this.auth.verifyCode(parsed.data);
    if (!result) throw new BadRequestException(INVALID_CODE_MESSAGE);

    this.setSessionCookie(res, result.sessionToken);
    return result.user;
  }

  @Get("google")
  google(@Res() res: Response) {
    const credentials = this.googleCredentials();
    if (!credentials) return res.redirect(`${this.webUrl()}/join?error=google-unavailable`);

    const state = randomBytes(24).toString("base64url");
    res.cookie(OAUTH_STATE_COOKIE, state, {
      httpOnly: true,
      sameSite: "lax",
      secure: this.config.get<string>("NODE_ENV") === "production",
      maxAge: OAUTH_STATE_TTL_MS,
      path: "/auth/google",
    });
    return res.redirect(buildAuthorizeUrl(credentials, state));
  }

  @Get("google/callback")
  async googleCallback(
    @Query("code") code: string | undefined,
    @Query("state") state: string | undefined,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const failed = `${this.webUrl()}/join?error=google-failed`;
    const credentials = this.googleCredentials();
    const expected = req.headers.cookie
      ?.split(";")
      .map((part) => part.trim().split("="))
      .find(([key]) => key === OAUTH_STATE_COOKIE)?.[1];
    res.clearCookie(OAUTH_STATE_COOKIE, { path: "/auth/google" });
    if (!credentials || !code || !state || state !== expected) return res.redirect(failed);

    const profile = await fetchGoogleProfile(credentials, code).catch(() => null);
    if (!profile) return res.redirect(failed);

    const result = await this.auth.signInWithEmail(profile.email, profile.name);
    this.setSessionCookie(res, result.sessionToken);
    return res.redirect(`${this.webUrl()}/adventures?welcome=1`);
  }

  private webUrl() {
    return this.config.get<string>("WEB_URL") ?? "http://localhost:3000";
  }

  private googleCredentials(): GoogleCredentials | null {
    const clientId = this.config.get<string>("GOOGLE_CLIENT_ID");
    const clientSecret = this.config.get<string>("GOOGLE_CLIENT_SECRET");
    if (!clientId || !clientSecret) return null;

    const apiUrl = this.config.get<string>("API_PUBLIC_URL") ?? "http://localhost:3001";
    return { clientId, clientSecret, redirectUri: `${apiUrl}/auth/google/callback` };
  }

  private setSessionCookie(res: Response, sessionToken: string) {
    res.cookie(SESSION_COOKIE, sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: this.config.get<string>("NODE_ENV") === "production",
      maxAge: SESSION_TTL_DAYS * 86_400_000,
      path: "/",
    });
  }

  @Get("me")
  @UseGuards(SessionGuard)
  me(@CurrentUser() user: AuthUser) {
    return user;
  }

  @Post("logout")
  @HttpCode(204)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    await this.auth.logout(req);
    res.clearCookie(SESSION_COOKIE, { path: "/" });
  }
}
