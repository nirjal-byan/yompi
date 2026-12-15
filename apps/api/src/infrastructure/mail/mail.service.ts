import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import nodemailer, { type Transporter } from "nodemailer";
import { LOGIN_LINK_TTL_MINUTES } from "@yompi/shared";

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter: Transporter;
  private readonly from: string;

  constructor(config: ConfigService) {
    const user = config.get<string>("SMTP_USER");
    this.transporter = nodemailer.createTransport({
      host: config.get<string>("SMTP_HOST") ?? "localhost",
      port: Number(config.get<string>("SMTP_PORT") ?? 1025),
      secure: config.get<string>("SMTP_SECURE") === "true",
      auth: user ? { user, pass: config.get<string>("SMTP_PASSWORD") } : undefined,
    });
    this.from = config.get<string>("MAIL_FROM") ?? "YOMPI <no-reply@yompi.local>";
  }

  async sendLoginEmail(to: string, name: string, link: string, code: string): Promise<void> {
    const subject = `${code} is your YOMPI sign-in code`;
    const text =
      `Hi ${name},\n\nYour YOMPI sign-in code is: ${code}\n\n` +
      `Or use this link to sign in:\n${link}\n\n` +
      `The code and the link expire in ${LOGIN_LINK_TTL_MINUTES} minutes and work once. ` +
      `If you did not ask for them, you can ignore this email.`;
    const html = `
<div style="font-family:Arial,sans-serif;background:#f4f4f2;padding:32px;color:#1b1b1b">
  <div style="max-width:480px;margin:auto;background:#ffffff;border:1px solid #e6e8ea;border-radius:16px;padding:32px">
    <h1 style="margin:0 0 12px;font-size:22px">Your adventure is waiting</h1>
    <p>Hi ${escapeHtml(name)}, enter this code on YOMPI to sign in:</p>
    <p style="margin:20px 0;font-size:34px;font-weight:bold;letter-spacing:8px">${escapeHtml(code)}</p>
    <p>Or just tap the button:</p>
    <p style="margin:20px 0">
      <a href="${link}" style="background:#1b1b1b;color:#ffffff;border-radius:999px;padding:12px 22px;text-decoration:none;font-weight:bold">Sign in to YOMPI</a>
    </p>
    <p style="font-size:13px;color:#5b5f63">The code and the link expire in ${LOGIN_LINK_TTL_MINUTES} minutes and work once. If you did not ask for them, you can ignore this email.</p>
  </div>
</div>`;

    try {
      await this.transporter.sendMail({ from: this.from, to, subject, text, html });
    } catch (error) {
      this.logger.error(`Failed to send sign-in email: ${(error as Error).message}`);
    }
  }
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
