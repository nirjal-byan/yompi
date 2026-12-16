import { fileURLToPath } from "node:url";
import { Injectable, Logger } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import nodemailer, { type Transporter } from "nodemailer";
import { LOGO_CONTENT_ID, buildLoginEmail } from "./login-email.js";

const LOGO_ATTACHMENT = {
  path: fileURLToPath(new URL("../../../assets/yompi-mark.png", import.meta.url)),
  cid: LOGO_CONTENT_ID,
  contentType: "image/png",
  contentDisposition: "inline" as const,
  filename: false as const,
};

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
    try {
      await this.transporter.sendMail({
        from: this.from,
        to,
        ...buildLoginEmail({ name, link, code }),
        attachments: [LOGO_ATTACHMENT],
      });
    } catch (error) {
      this.logger.error(`Failed to send sign-in email: ${(error as Error).message}`);
    }
  }
}
