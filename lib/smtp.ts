// Small email sender (SMTP over SSL) used by the booking flow.
// Settings come from Vercel environment variables:
// SMTP_HOST (default smtp.zoho.com), SMTP_PORT (default 465), SMTP_USER, SMTP_PASS.
import tls from "node:tls";

type Mail = { to: string; subject: string; text: string; replyTo?: string };

function encodeHeader(value: string) {
  return `=?UTF-8?B?${Buffer.from(value, "utf8").toString("base64")}?=`;
}

function wrap76(b64: string) {
  return b64.replace(/.{1,76}/g, "$&\r\n");
}

export async function sendMail(mail: Mail): Promise<void> {
  const host = process.env.SMTP_HOST || "smtp.zoho.com";
  const port = Number(process.env.SMTP_PORT || 465);
  const user = process.env.SMTP_USER || "";
  const pass = process.env.SMTP_PASS || "";
  if (!user || !pass) throw new Error("SMTP settings are missing");
  if (/[\r\n]/.test(mail.to) || /[\r\n]/.test(mail.replyTo || "")) throw new Error("Invalid address");

  const socket = tls.connect({ host, port, servername: host });
  socket.setEncoding("utf8");
  socket.setTimeout(20000, () => socket.destroy(new Error("SMTP timeout")));

  let buffer = "";
  let waiting: ((line: string) => void) | null = null;
  let failed: ((err: Error) => void) | null = null;

  socket.on("data", (chunk: string) => {
    buffer += chunk;
    // A full reply ends with a line like "250 text" (code + space).
    const lines = buffer.split("\r\n");
    for (let i = 0; i < lines.length - 1; i++) {
      if (/^\d{3} /.test(lines[i])) {
        const reply = lines.slice(0, i + 1).join("\n");
        buffer = lines.slice(i + 1).join("\r\n");
        const w = waiting;
        waiting = null;
        w?.(reply);
        return;
      }
    }
  });
  socket.on("error", (err) => failed?.(err));

  const expect = (code: string) =>
    new Promise<void>((resolve, reject) => {
      failed = reject;
      waiting = (reply) => (reply.slice(0, 3) === code ? resolve() : reject(new Error(`SMTP: ${reply}`)));
    });
  const send = async (line: string, code: string) => {
    const p = expect(code);
    socket.write(line + "\r\n");
    await p;
  };

  try {
    await expect("220");
    await send("EHLO arabnursementor.com", "250");
    await send("AUTH LOGIN", "334");
    await send(Buffer.from(user).toString("base64"), "334");
    await send(Buffer.from(pass).toString("base64"), "235");
    await send(`MAIL FROM:<${user}>`, "250");
    await send(`RCPT TO:<${mail.to}>`, "250");
    await send("DATA", "354");
    const headers = [
      `From: ${encodeHeader("Arab Nurse Mentor")} <${user}>`,
      `To: <${mail.to}>`,
      mail.replyTo ? `Reply-To: <${mail.replyTo}>` : "",
      `Subject: ${encodeHeader(mail.subject)}`,
      `Date: ${new Date().toUTCString()}`,
      `Message-ID: <${Date.now()}.${Math.random().toString(36).slice(2)}@arabnursementor.com>`,
      "MIME-Version: 1.0",
      "Content-Type: text/plain; charset=UTF-8",
      "Content-Transfer-Encoding: base64",
    ].filter(Boolean);
    const body = wrap76(Buffer.from(mail.text, "utf8").toString("base64"));
    await send(headers.join("\r\n") + "\r\n\r\n" + body + "\r\n.", "250");
    socket.write("QUIT\r\n");
  } finally {
    socket.end();
  }
}
