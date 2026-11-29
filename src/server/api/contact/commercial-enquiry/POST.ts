import type { Request, Response } from "express";
import { sendEmail } from "@/server/email";

const SUBJECT_OWNER = "New commercial enquiry — All Scaffolding Services Kent Ltd";
const SUBJECT_CUSTOMER = "Your commercial scaffolding enquiry — All Scaffolding Services Kent Ltd";

function ownerText(d: Record<string, string>): string {
  return `New commercial scaffolding enquiry received.

Contact name:   ${d.contactName}
Company:        ${d.companyName}
Role:           ${d.role}
Email:          ${d.email}
Phone:          ${d.phone}
Project address:${d.projectAddress}
Project type:   ${d.projectType}
Contract value: ${d.contractValue || "Not specified"}
Start date:     ${d.startDate || "Not specified"}
Duration:       ${d.duration || "Not specified"}
Storeys/height: ${d.height || "Not specified"}
Access notes:   ${d.accessNotes || "None"}
Design required:${d.designRequired || "Not specified"}
How did you hear: ${d.hearAboutUs || "Not specified"}

Submitted: ${new Date().toLocaleString("en-GB", { timeZone: "Europe/London" })}
`;
}

function customerHtml(name: string): string {
  return `<p>Hello ${name},</p>
<p>Thank you for your commercial scaffolding enquiry with All Scaffolding Services Kent Ltd.</p>
<p>We've received your project details and a member of our commercial team will contact you within <strong>4 working hours</strong> to discuss your requirements and arrange a site visit if needed.</p>
<p>For urgent commercial projects, please call us directly on <strong>07956 491594</strong> — we're available Monday to Sunday, 06:30–20:00.</p>
<p>We hold Constructionline Gold accreditation and Achilles SSIP certification, and carry full public liability insurance for all commercial contracts.</p>
<p>Kind regards,</p>
<p><strong>Stewart Smith &amp; The Team</strong><br>
All Scaffolding Services Kent Ltd<br>
07956 491594 | <a href="https://allscaff.uk">allscaff.uk</a></p>`;
}

function customerText(name: string): string {
  return `Hello ${name},

Thank you for your commercial scaffolding enquiry with All Scaffolding Services Kent Ltd.

We've received your project details and a member of our commercial team will contact you within 4 working hours to discuss your requirements and arrange a site visit if needed.

For urgent commercial projects, please call us directly on 07956 491594 — we're available Monday to Sunday, 06:30–20:00.

Kind regards,
Stewart Smith & The Team
All Scaffolding Services Kent Ltd
07956 491594 | https://allscaff.uk`;
}

export default async function handler(req: Request, res: Response): Promise<void> {
  const d = req.body as Record<string, string>;
  const { contactName, companyName, role, email, phone, projectAddress, projectType } = d;

  if (!contactName || !companyName || !role || !email || !phone || !projectAddress || !projectType) {
    res.status(400).json({ success: false, error: "Required fields missing." });
    return;
  }

  try {
    await sendEmail({
      fromName: "All Scaffolding Website",
      to: "info@allscaff.uk",
      subject: SUBJECT_OWNER,
      text: ownerText(d),
      html: `<pre style="font-family:monospace">${ownerText(d)}</pre>`,
    });
  } catch (err) {
    console.error("commercial.notify.failed", err);
  }

  if (email) {
    sendEmail({
      fromName: "All Scaffolding Services Kent Ltd",
      to: email,
      subject: SUBJECT_CUSTOMER,
      text: customerText(contactName),
      html: customerHtml(contactName),
    }).catch(() => {});
  }

  res.status(200).json({ success: true });
}
