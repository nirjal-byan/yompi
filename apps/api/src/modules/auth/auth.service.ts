import { createHash, randomBytes, randomInt } from "node:crypto";
import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import {
  type AuthUser,
  LOGIN_CODE_LENGTH,
  LOGIN_LINK_TTL_MINUTES,
  type RequestLinkInput,
  type VerifyCodeInput,
} from "@yompi/shared";
import { PrismaService } from "../../infrastructure/database/prisma.service.js";
import { MailService } from "../../infrastructure/mail/mail.service.js";
import { isAdminEmail, parseAdminEmails } from "./admin-emails.js";

export const SESSION_COOKIE = "yompi_session";
export const SESSION_TTL_DAYS = 30;

const MAX_LINKS_PER_WINDOW = 3;
const MAX_CODE_ATTEMPTS = 5;

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");
const newToken = () => randomBytes(32).toString("base64url");
const newCode = () =>
  String(randomInt(0, 10 ** LOGIN_CODE_LENGTH)).padStart(LOGIN_CODE_LENGTH, "0");
const hashCode = (email: string, code: string) => sha256(`${email}:${code}`);

interface SignedIn {
  sessionToken: string;
  user: AuthUser;
}

interface LoginTokenRow {
  id: string;
  email: string;
  name: string | null;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
    private readonly config: ConfigService,
  ) {}

  async requestLink(input: RequestLinkInput): Promise<void> {
    const db = this.prisma.client;
    const user = await db.user.findUnique({ where: { email: input.email } });
    if (input.mode === "login" && !user) return;

    const windowStart = new Date(Date.now() - LOGIN_LINK_TTL_MINUTES * 60_000);
    const recent = await db.loginToken.count({
      where: { email: input.email, createdAt: { gte: windowStart } },
    });
    if (recent >= MAX_LINKS_PER_WINDOW) {
      this.logger.warn("Sign-in link rate limit reached for an address");
      return;
    }

    const name = user?.name ?? (input.mode === "signup" ? input.name : undefined);
    const token = newToken();
    const code = newCode();
    await db.loginToken.create({
      data: {
        tokenHash: sha256(token),
        codeHash: hashCode(input.email, code),
        email: input.email,
        name,
        expiresAt: new Date(Date.now() + LOGIN_LINK_TTL_MINUTES * 60_000),
      },
    });

    const apiUrl = this.config.get<string>("API_PUBLIC_URL") ?? "http://localhost:3001";
    const link = `${apiUrl}/auth/verify?token=${encodeURIComponent(token)}`;
    await this.mail.sendLoginEmail(input.email, name ?? input.email, link, code);
  }

  async verifyLink(token: string): Promise<SignedIn | null> {
    const row = await this.prisma.client.loginToken.findUnique({
      where: { tokenHash: sha256(token) },
    });
    if (!row || row.usedAt || row.expiresAt < new Date()) return null;

    return this.consumeAndSignIn(row);
  }

  async verifyCode({ email, code }: VerifyCodeInput): Promise<SignedIn | null> {
    const db = this.prisma.client;
    const row = await db.loginToken.findFirst({
      where: { email, usedAt: null, expiresAt: { gt: new Date() }, codeHash: { not: null } },
      orderBy: { createdAt: "desc" },
    });
    if (!row || row.attempts >= MAX_CODE_ATTEMPTS) return null;

    if (row.codeHash !== hashCode(email, code)) {
      await db.loginToken.update({ where: { id: row.id }, data: { attempts: { increment: 1 } } });
      return null;
    }

    return this.consumeAndSignIn(row);
  }

  private async consumeAndSignIn(row: LoginTokenRow): Promise<SignedIn | null> {
    const db = this.prisma.client;
    const claimed = await db.loginToken.updateMany({
      where: { id: row.id, usedAt: null },
      data: { usedAt: new Date() },
    });
    if (claimed.count === 0) return null;

    return this.startSession(row.email, row.name);
  }

  async signInWithEmail(email: string, name: string): Promise<SignedIn> {
    return this.startSession(email, name);
  }

  private async startSession(email: string, name: string | null): Promise<SignedIn> {
    const db = this.prisma.client;
    const user = await db.user.upsert({
      where: { email },
      update: {},
      create: { email, name: name ?? email.split("@")[0] },
    });

    const sessionToken = newToken();
    await db.session.create({
      data: {
        tokenHash: sha256(sessionToken),
        userId: user.id,
        expiresAt: new Date(Date.now() + SESSION_TTL_DAYS * 86_400_000),
      },
    });
    return { sessionToken, user: { id: user.id, email: user.email, name: user.name } };
  }

  async getUserFromRequest(request: { headers: { cookie?: string } }): Promise<AuthUser | null> {
    const token = readCookie(request.headers.cookie, SESSION_COOKIE);
    if (!token) return null;
    const session = await this.prisma.client.session.findUnique({
      where: { tokenHash: sha256(token) },
      include: { user: true },
    });
    if (!session || session.expiresAt < new Date()) return null;
    const { id, email, name } = session.user;
    return { id, email, name, isAdmin: this.isAdmin(email) };
  }

  private isAdmin(email: string): boolean {
    return isAdminEmail(email, parseAdminEmails(this.config.get<string>("ADMIN_EMAILS")));
  }

  async logout(request: { headers: { cookie?: string } }): Promise<void> {
    const token = readCookie(request.headers.cookie, SESSION_COOKIE);
    if (token) {
      await this.prisma.client.session.deleteMany({ where: { tokenHash: sha256(token) } });
    }
  }
}

function readCookie(header: string | undefined, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return undefined;
}
