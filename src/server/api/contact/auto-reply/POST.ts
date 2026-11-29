import type { Request, Response } from "express";
import { sendEmail } from "@/server/email";

type SendFailureKind =
  | "gateway-unreachable"
  | "gateway-rejected"
  | "gateway-error"
  | "no-message-id"
  | "unknown";

function sendFailureKind(error: unknown): SendFailureKind {
  const message: string = error instanceof Error ? error.message : "";
  if (message.startsWith("email gateway unreachable")) return "gateway-unreachable";
  if (message.startsWith("email send succeeded")) return "no-message-id";
  if (message.startsWith("email send failed: refused")) return "gateway-rejected";
  if (message.startsWith("email send failed: HTTP 5")) return "gateway-error";
  if (message.startsWith("email send failed: non-JSON response")) return "gateway-error";
  if (message.startsWith("email send failed:")) return "gateway-rejected";
  if (message.startsWith("email send failed")) return "gateway-error";
  return "unknown";
}

const SUBJECT = "We've received your enquiry – All Scaffolding Services Kent Ltd";

const TEXT_BODY = `Hello,

Thank you for getting in touch with All Scaffolding Services Kent Ltd. This is a quick note to confirm we've received your enquiry at our Hextable office.

We're reviewing your details now and will get back to you shortly to discuss your project or arrange a site visit.

If you have any photos of the property or site access that might help us quote, feel free to simply reply to this email. For anything urgent, you can call us directly on 07956 491594.

Kind regards,

Stewart Smith & The Team
All Scaffolding Services Kent Ltd
07956 491594 | https://allscaff.uk`;

const HTML_BODY = `<p>Hello,</p>
<p>Thank you for getting in touch with All Scaffolding Services Kent Ltd. This is a quick note to confirm we've received your enquiry at our Hextable office.</p>
<p>We're reviewing your details now and will get back to you shortly to discuss your project or arrange a site visit.</p>
<p>If you have any photos of the property or site access that might help us quote, feel free to simply reply to this email. For anything urgent, you can call us directly on <strong>07956 491594</strong>.</p>
<p>Kind regards,</p>
<p>
  <strong>Stewart Smith &amp; The Team</strong><br>
  All Scaffolding Services Kent Ltd<br>
  07956 491594 | <a href="https://allscaff.uk">https://allscaff.uk</a>
</p>`;

export default async function handler(req: Request, res: Response): Promise<void> {
  const to = req.body?.to as unknown;
  if (typeof to !== "string" || !to.includes("@")) {
    res.status(400).json({ success: false, error: "valid to address required" });
    return;
  }

  try {
    const { messageId } = await sendEmail({
      fromName: "All Scaffolding Services Kent Ltd",
      to,
      subject: SUBJECT,
      text: TEXT_BODY,
      html: HTML_BODY,
    });
    console.log("auto-reply.send.ok", { messageId });
    res.status(200).json({ success: true });
  } catch (error) {
    console.error("auto-reply.send.failed", { kind: sendFailureKind(error) });
    // Never surface send failures to the caller — the enquiry was already
    // accepted by the Inbox backend; the auto-reply is best-effort only.
    res.status(200).json({ success: false });
  }
}
