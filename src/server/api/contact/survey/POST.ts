import type { Request, Response } from "express";
import { sendEmail } from "@/server/email";

const SUBJECT_OWNER = "New free site survey request — All Scaffolding Services Kent Ltd";
const SUBJECT_CUSTOMER = "Your free site survey request — All Scaffolding Services Kent Ltd";

function ownerText(d: Record<string, string>): string {
  return `New free site survey request received.

Name:    ${d.name}
Email:   ${d.email}
Phone:   ${d.phone}
Address: ${d.address}
Work type: ${d.workType}
Preferred date: ${d.preferredDate || "Not specified"}
Notes:   ${d.notes || "None"}

Submitted: ${new Date().toLocaleString("en-GB", { timeZone: "Europe/London" })}
`;
}

function customerHtml(name: string): string {
  return `<p>Hello ${name},</p>
<p>Thank you for requesting a free site survey with All Scaffolding Services Kent Ltd.</p>
<p>We've received your request and one of our team will be in touch within <strong>one working day</strong> to confirm your survey appointment.</p>
<p>In the meantime, if you have any questions or need to speak to us urgently, please call <strong>07956 491594</strong> — we're available Monday to Sunday, 06:30–20:00.</p>
<p>Kind regards,</p>
<p><strong>Stewart Smith &amp; The Team</strong><br>
All Scaffolding Services Kent Ltd<br>
07956 491594 | <a href="https://allscaff.uk">allscaff.uk</a></p>`;
}

function customerText(name: string): string {
  return `Hello ${name},

Thank you for requesting a free site survey with All Scaffolding Services Kent Ltd.

We've received your request and one of our team will be in touch within one working day to confirm your survey appointment.

If you need to speak to us urgently, please call 07956 491594 — we're available Monday to Sunday, 06:30–20:00.

Kind regards,
Stewart Smith & The Team
All Scaffolding Services Kent Ltd
07956 491594 | https://allscaff.uk`;
}

export default async function handler(req: Request, res: Response): Promise<void> {
  const { name, email, phone, address, workType, preferredDate, notes } = req.body as Record<string, string>;

  if (!name || !email || !phone || !address || !workType) {
    res.status(400).json({ success: false, error: "Required fields missing." });
    return;
  }

  const data = { name, email, phone, address, workType, preferredDate: preferredDate ?? "", notes: notes ?? "" };

  try {
    // Notify the business
    await sendEmail({
      fromName: "All Scaffolding Website",
      to: "info@allscaff.uk",
      subject: SUBJECT_OWNER,
      text: ownerText(data),
      html: `<pre style="font-family:monospace">${ownerText(data)}</pre>`,
    });
  } catch (err) {
    console.error("survey.notify.failed", err);
  }

  // Auto-reply to customer — best-effort
  if (email) {
    sendEmail({
      fromName: "All Scaffolding Services Kent Ltd",
      to: email,
      subject: SUBJECT_CUSTOMER,
      text: customerText(name),
      html: customerHtml(name),
    }).catch(() => {});
  }

  res.status(200).json({ success: true });
}
