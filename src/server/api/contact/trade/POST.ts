import type { Request, Response } from "express";
import { sendEmail } from "@/server/email";

const SUBJECT_OWNER = "New trade account application — All Scaffolding Services Kent Ltd";
const SUBJECT_CUSTOMER = "Your trade account application — All Scaffolding Services Kent Ltd";

function ownerText(d: Record<string, string>): string {
  return `New trade account application received.

Contact name: ${d.contactName}
Company:      ${d.companyName}
Trade type:   ${d.tradeType}
Email:        ${d.email}
Phone:        ${d.phone}
Address:      ${d.address}
Company no.:  ${d.companyNumber || "Not provided"}
VAT no.:      ${d.vatNumber || "Not provided"}
Credit terms: ${d.creditTerms}
Avg. monthly spend: ${d.monthlySpend || "Not specified"}
How did you hear: ${d.hearAboutUs || "Not specified"}
Notes:        ${d.notes || "None"}

Submitted: ${new Date().toLocaleString("en-GB", { timeZone: "Europe/London" })}
`;
}

function customerHtml(name: string, company: string): string {
  return `<p>Hello ${name},</p>
<p>Thank you for applying for a trade account with All Scaffolding Services Kent Ltd.</p>
<p>We've received your application for <strong>${company}</strong> and our accounts team will review it within <strong>2 working days</strong>. We may contact you to verify a few details before activating your account.</p>
<p>Once approved, your trade account gives you:</p>
<ul>
  <li>Priority scheduling across Kent and South East London</li>
  <li>Dedicated account manager</li>
  <li>Consolidated monthly invoicing</li>
  <li>Preferential rates on repeat bookings</li>
</ul>
<p>If you have any questions in the meantime, call us on <strong>07956 491594</strong>.</p>
<p>Kind regards,</p>
<p><strong>Stewart Smith &amp; The Team</strong><br>
All Scaffolding Services Kent Ltd<br>
07956 491594 | <a href="https://allscaff.uk">allscaff.uk</a></p>`;
}

function customerText(name: string, company: string): string {
  return `Hello ${name},

Thank you for applying for a trade account with All Scaffolding Services Kent Ltd.

We've received your application for ${company} and our accounts team will review it within 2 working days. We may contact you to verify a few details before activating your account.

Once approved, your trade account gives you:
- Priority scheduling across Kent and South East London
- Dedicated account manager
- Consolidated monthly invoicing
- Preferential rates on repeat bookings

If you have any questions, call us on 07956 491594.

Kind regards,
Stewart Smith & The Team
All Scaffolding Services Kent Ltd
07956 491594 | https://allscaff.uk`;
}

export default async function handler(req: Request, res: Response): Promise<void> {
  const d = req.body as Record<string, string>;
  const { contactName, companyName, tradeType, email, phone, address, creditTerms } = d;

  if (!contactName || !companyName || !tradeType || !email || !phone || !address || !creditTerms) {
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
    console.error("trade.notify.failed", err);
  }

  if (email) {
    sendEmail({
      fromName: "All Scaffolding Services Kent Ltd",
      to: email,
      subject: SUBJECT_CUSTOMER,
      text: customerText(contactName, companyName),
      html: customerHtml(contactName, companyName),
    }).catch(() => {});
  }

  res.status(200).json({ success: true });
}
