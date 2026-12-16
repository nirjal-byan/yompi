import { LOGIN_LINK_TTL_MINUTES } from "@yompi/shared";

export const LOGO_CONTENT_ID = "yompi-logo";

interface LoginEmailInput {
  name: string;
  link: string;
  code: string;
}

export interface LoginEmail {
  subject: string;
  text: string;
  html: string;
}

export function buildLoginEmail({ name, link, code }: LoginEmailInput): LoginEmail {
  return {
    subject: `🐇 ${code} is your YOMPI trail code`,
    text:
      `Namaste ${name}!\n\nYompi hopped down the mountain with your sign-in code: ${code}\n\n` +
      `Or take the shortcut:\n${link}\n\n` +
      `The code and the link expire in ${LOGIN_LINK_TTL_MINUTES} minutes and work once. ` +
      `If you did not ask for them, you can ignore this email.`,
    html: renderHtml(escapeHtml(name), escapeHtml(link), escapeHtml(code)),
  };
}

function renderHtml(name: string, link: string, code: string): string {
  return `<!doctype html>
<html lang="en">
<body style="margin:0;padding:0;background:#eaf6ff">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eaf6ff;font-family:'Trebuchet MS',Arial,sans-serif;color:#2b211c">
  <tr><td align="center" style="padding:32px 12px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:24px;overflow:hidden">
      <tr><td align="center" style="background:#ffd98a;padding:28px 24px 8px">
        <img src="cid:${LOGO_CONTENT_ID}" width="132" height="121" alt="Yompi the trekking bunny" style="display:block;border:0">
      </td></tr>
      <tr><td align="center" style="background:#ffd98a;padding:0 24px 20px">
        <div style="font-size:30px;font-weight:bold;letter-spacing:-1px">yompi</div>
        <div style="font-size:13px">Your Himalayan Buddy</div>
      </td></tr>
      <tr><td style="background:#4caf6d;height:8px;font-size:0;line-height:0">&nbsp;</td></tr>
      <tr><td align="center" style="padding:28px 28px 8px">
        <h1 style="margin:0 0 10px;font-size:24px">Namaste, ${name}! 👋</h1>
        <p style="margin:0;font-size:15px;line-height:22px;color:#5b5f63">I hopped all the way down the mountain to bring you this. Pop the code into the sign-in page and we're off!</p>
      </td></tr>
      <tr><td align="center" style="padding:18px 28px">
        <table role="presentation" cellpadding="0" cellspacing="0" style="border:2px dashed #f5a524;border-radius:18px;background:#fff8e8">
          <tr><td align="center" style="padding:14px 30px">
            <div style="font-size:12px;font-weight:bold;color:#b56f00">🎟️ YOUR TRAIL PASS</div>
            <div style="font-size:38px;font-weight:bold;letter-spacing:10px;padding-left:10px">${code}</div>
          </td></tr>
        </table>
      </td></tr>
      <tr><td align="center" style="padding:4px 28px 24px">
        <p style="margin:0 0 14px;font-size:14px;color:#5b5f63">Paws too tired to type? Take the shortcut:</p>
        <a href="${link}" style="display:inline-block;background:#1b1b1b;color:#ffffff;border-radius:999px;padding:14px 30px;text-decoration:none;font-weight:bold;font-size:15px">Hop in →</a>
      </td></tr>
      <tr><td style="padding:0 28px 24px">
        <div style="background:#eaf6ee;border-radius:16px;padding:14px 16px;font-size:13px;line-height:20px">
          🏔️ <strong>Trail tip:</strong> climb high, sleep low. Your body will thank you.
        </div>
      </td></tr>
      <tr><td align="center" style="border-top:1px solid #eeeeee;padding:18px 28px 24px;font-size:12px;line-height:18px;color:#8a8f93">
        The code and the link expire in ${LOGIN_LINK_TTL_MINUTES} minutes and work once.<br>
        Didn't ask for this? Just ignore it, no carrots harmed. 🥕
      </td></tr>
    </table>
    <p style="margin:16px 0 0;font-size:12px;color:#7b8a96">Big mountains. Little hops.</p>
  </td></tr>
</table>
</body>
</html>`;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);
}
