import nodemailer from "nodemailer";
import { getDb } from "@/lib/mongodb";
import { getCmsContent } from "@/lib/cms";

export interface AiCapturedLeadPayload {
  visitorName: string;
  visitorPhone: string;
  visitorEmail: string;
  service: string;
  estimatedPrice?: string;
  address: string;
  preferredDate?: string;
  preferredTime?: string;
  additionalDetails?: string;
  requestType?: string;
}

export interface SaveAiLeadResult {
  saved: boolean;
  leadId: string | null;
  emailDelivered: boolean;
  customerEmailDelivered: boolean;
}

function escapeHtml(val: string): string {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function cleanStr(val: unknown, maxLen: number): string {
  return String(val ?? "")
    .replace(/\u0000/g, "")
    .trim()
    .slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function saveAiChatLeadAndNotify(params: {
  sessionId: string;
  pageUrl?: string;
  lead: AiCapturedLeadPayload;
  transcriptSnippet?: string;
}): Promise<SaveAiLeadResult> {
  const visitorName = cleanStr(params.lead.visitorName, 120) || "Website Visitor";
  const visitorPhone = cleanStr(params.lead.visitorPhone, 60);
  const visitorEmail = cleanStr(params.lead.visitorEmail, 160);
  const service = cleanStr(params.lead.service, 240) || "Handyman Service";
  const estimatedPrice = cleanStr(params.lead.estimatedPrice, 80);
  const address = cleanStr(params.lead.address, 260);
  const preferredDate = cleanStr(params.lead.preferredDate, 100);
  const preferredTime = cleanStr(params.lead.preferredTime, 120);
  const additionalDetails = cleanStr(params.lead.additionalDetails, 2000);
  const requestType =
    cleanStr(params.lead.requestType, 80) || "AI Chat Appointment";
  const pageUrl = cleanStr(params.pageUrl, 400) || "/";

  const cms = await getCmsContent();
  const sitePhone = cms.business.phoneDisplay || "(815) 401-2059";
  const sitePhoneHref = cms.business.phoneHref || "tel:+18154012059";
  const siteEmail = cms.business.email || "";

  const toEmail = siteEmail || process.env.CONTACT_TO_EMAIL || "jack@stellrit.com";
  const ccEmail =
    process.env.CONTACT_TO_EMAIL &&
    process.env.CONTACT_TO_EMAIL.toLowerCase() !== toEmail.toLowerCase()
      ? process.env.CONTACT_TO_EMAIL
      : undefined;

  const fields = [
    { label: "Request Type", value: requestType },
    { label: "Service Requested", value: service },
    ...(estimatedPrice ? [{ label: "Estimated Price", value: estimatedPrice }] : []),
    { label: "Customer Name", value: visitorName },
    ...(visitorPhone ? [{ label: "Phone Number", value: visitorPhone }] : []),
    ...(visitorEmail ? [{ label: "Email Address", value: visitorEmail }] : []),
    ...(address ? [{ label: "Service Address", value: address }] : []),
    ...(preferredDate ? [{ label: "Preferred Date", value: preferredDate }] : []),
    ...(preferredTime ? [{ label: "Preferred Time / Call Window", value: preferredTime }] : []),
    ...(additionalDetails
      ? [{ label: "Additional Details / Codes", value: additionalDetails }]
      : []),
    { label: "Chat Session ID", value: params.sessionId },
  ];

  const summaryMessage = [
    `${service}${estimatedPrice ? ` (${estimatedPrice})` : ""}`,
    preferredDate || preferredTime
      ? `Preferred: ${[preferredDate, preferredTime].filter(Boolean).join(" · ")}`
      : "",
    address ? `Address: ${address}` : "",
    additionalDetails ? `Notes: ${additionalDetails}` : "",
  ]
    .filter(Boolean)
    .join(" | ");

  let savedLeadId: unknown = null;
  if (process.env.MONGODB_URI) {
    try {
      const db = await getDb();
      const col = db.collection("leads");

      // Prevent duplicate lead insertion if visitor sends another thank-you message in the same session
      const recentDup = await col.findOne({
        leadSource: "ai_chat",
        chatSessionId: params.sessionId,
        service,
        createdAt: { $gte: new Date(Date.now() - 10 * 60 * 1000) },
      });

      if (recentDup) {
        return {
          saved: true,
          leadId: String(recentDup._id),
          emailDelivered: Boolean(recentDup.emailDelivered),
          customerEmailDelivered: Boolean(recentDup.customerEmailDelivered),
        };
      }

      const insertRes = await col.insertOne({
        formName: "AI Chat Appointment",
        leadSource: "ai_chat",
        chatSessionId: params.sessionId,
        pageUrl,
        visitorName,
        visitorPhone,
        visitorEmail,
        service,
        estimatedPrice,
        address,
        preferredDate,
        preferredTime,
        additionalDetails,
        message: summaryMessage,
        replyTo: isValidEmail(visitorEmail) ? visitorEmail : null,
        fields,
        transcriptSnippet: params.transcriptSnippet || "",
        deliveredTo: toEmail,
        emailDelivered: false,
        customerEmailDelivered: false,
        status: "new",
        isRead: false,
        notes: "",
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      savedLeadId = insertRes.insertedId;
    } catch (dbErr) {
      console.error("[AI Lead Saver] MongoDB insert error:", dbErr);
    }
  }

  let emailDelivered = false;
  let customerEmailDelivered = false;

  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  if (smtpUser && smtpPass) {
    try {
      const smtpHost = process.env.SMTP_HOST || "smtppro.zoho.com";
      const smtpPort = Number(process.env.SMTP_PORT || "465");
      const smtpSecure =
        process.env.SMTP_SECURE !== undefined
          ? process.env.SMTP_SECURE === "true"
          : smtpPort === 465;
      const fromEmail = process.env.CONTACT_FROM_EMAIL || smtpUser;

      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpSecure,
        auth: { user: smtpUser, pass: smtpPass },
      });

      const submittedAt = new Date().toLocaleString("en-US", {
        timeZone: "America/Chicago",
        dateStyle: "medium",
        timeStyle: "short",
      });

      const rowsHtml = fields
        .map(
          (f) => `
          <tr>
            <td style="padding:10px 14px;border-bottom:1px solid #E2E8F0;font-weight:700;color:#0F172A;width:36%;font-size:13.5px;vertical-align:top;">${escapeHtml(f.label)}</td>
            <td style="padding:10px 14px;border-bottom:1px solid #E2E8F0;color:#334155;font-size:13.5px;line-height:1.5;white-space:pre-line;">${escapeHtml(f.value)}</td>
          </tr>`
        )
        .join("");

      const adminHtml = `
        <!doctype html>
        <html>
          <body style="margin:0;padding:24px;background:#F1F5F9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
            <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:640px;margin:0 auto;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E2E8F0;">
              <tr>
                <td style="background:linear-gradient(135deg,#0B1120 0%,#152238 65%,#2C180C 100%);padding:24px 28px;border-bottom:4px solid #FF6B00;">
                  <div style="font-size:11px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:#FFB067;margin-bottom:6px;">
                    AI Live Chat Lead · The Next Level Handyman LLC
                  </div>
                  <div style="font-size:21px;font-weight:800;color:#FFFFFF;line-height:1.25;">
                    New AI Chat Appointment — ${escapeHtml(service)}
                  </div>
                  <div style="font-size:12.5px;color:#CBD5E1;margin-top:6px;">
                    Captured via Website AI Live Chat · ${escapeHtml(submittedAt)} (CT)
                  </div>
                </td>
              </tr>
              <tr>
                <td style="padding:22px 26px;">
                  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;border:1px solid #E2E8F0;border-radius:10px;overflow:hidden;">
                    ${rowsHtml}
                  </table>
                  <p style="margin:18px 0 0;font-size:12.5px;color:#64748B;">
                    This lead has also been saved live in your Admin Dashboard under <strong>AI Leads</strong>.
                  </p>
                </td>
              </tr>
            </table>
          </body>
        </html>
      `;

      const plainText = [
        `New AI Chat Appointment — ${service}`,
        `Submitted: ${submittedAt} (CT)`,
        "",
        ...fields.map((f) => `${f.label}: ${f.value}`),
      ].join("\n");

      await transporter.sendMail({
        from: `"The Next Level Handyman AI Chat" <${fromEmail}>`,
        to: toEmail,
        cc: ccEmail,
        replyTo: isValidEmail(visitorEmail) ? visitorEmail : undefined,
        subject: `[AI Lead] ${service} — ${visitorName}`,
        text: plainText,
        html: adminHtml,
      });
      emailDelivered = true;

      // Customer confirmation email if valid and different from admin email
      if (
        isValidEmail(visitorEmail) &&
        visitorEmail.toLowerCase() !== toEmail.toLowerCase()
      ) {
        try {
          const customerHtml = `
            <!doctype html>
            <html>
              <body style="margin:0;padding:24px;background:#F1F5F9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
                <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;margin:0 auto;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E2E8F0;">
                  <tr>
                    <td style="background:#0F172A;padding:24px 28px;border-bottom:4px solid #FF6B00;">
                      <div style="font-size:11px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:#FFB067;margin-bottom:6px;">
                        The Next Level Handyman LLC · Bradley, IL
                      </div>
                      <div style="font-size:21px;font-weight:800;color:#FFFFFF;line-height:1.25;">
                        Appointment Request Received!
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:24px 28px;font-size:14.5px;line-height:1.65;color:#334155;">
                      <p style="margin:0 0 14px;">Hi <strong>${escapeHtml(visitorName.split(/\s+/)[0])}</strong>,</p>
                      <p style="margin:0 0 18px;">Thank you for booking through our website chat! Our team at <strong>The Next Level Handyman LLC</strong> has received your request and will confirm shortly during business hours (Monday–Friday, 9 AM–5 PM).</p>
                      <div style="padding:16px 18px;border-radius:12px;background:#F8FAFC;border:1px solid #E2E8F0;margin-bottom:18px;">
                        <div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#EA580C;margin-bottom:6px;">Appointment Summary</div>
                        <div><strong>Service:</strong> ${escapeHtml(service)}${estimatedPrice ? ` (${escapeHtml(estimatedPrice)})` : ""}</div>
                        ${preferredDate ? `<div><strong>Preferred Date:</strong> ${escapeHtml(preferredDate)}</div>` : ""}
                        ${preferredTime ? `<div><strong>Preferred Time:</strong> ${escapeHtml(preferredTime)}</div>` : ""}
                        ${address ? `<div><strong>Address:</strong> ${escapeHtml(address)}</div>` : ""}
                        ${additionalDetails ? `<div><strong>Additional Details:</strong> ${escapeHtml(additionalDetails)}</div>` : ""}
                      </div>
                      <p style="margin:0;">Need to make a quick change? Call us at <a href="${escapeHtml(sitePhoneHref)}" style="color:#EA580C;font-weight:700;text-decoration:none;">${escapeHtml(sitePhone)}</a>.</p>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:14px 28px;background:#F8FAFC;border-top:1px solid #E2E8F0;font-size:11.5px;color:#64748B;">
                      The Next Level Handyman LLC · Don't settle. Call the Next Level. · ${escapeHtml(sitePhone)}
                    </td>
                  </tr>
                </table>
              </body>
            </html>
          `;

          await transporter.sendMail({
            from: `"The Next Level Handyman LLC" <${fromEmail}>`,
            to: visitorEmail,
            replyTo: toEmail,
            subject: `Appointment Request Received — ${service}`,
            text: `Hi ${visitorName.split(/\s+/)[0]},\n\nThank you for booking with The Next Level Handyman LLC!\n\nService: ${service}${estimatedPrice ? ` (${estimatedPrice})` : ""}\nPreferred Date: ${preferredDate || "TBD"}\nPreferred Time: ${preferredTime || "TBD"}\nAddress: ${address || "TBD"}\n${additionalDetails ? `Additional Details: ${additionalDetails}\n` : ""}\nOur team will confirm shortly during business hours (Mon–Fri, 9 AM–5 PM). Questions? Call us at ${sitePhone}.`,
            html: customerHtml,
          });
          customerEmailDelivered = true;
        } catch (custErr) {
          console.warn("[AI Lead Saver] Customer confirmation warning:", custErr);
        }
      }

      if (savedLeadId && process.env.MONGODB_URI) {
        const db = await getDb();
        await db.collection("leads").updateOne(
          { _id: savedLeadId as never },
          { $set: { emailDelivered: true, customerEmailDelivered } }
        );
      }
    } catch (mailErr) {
      console.error("[AI Lead Saver] SMTP error:", mailErr);
    }
  }

  return {
    saved: Boolean(savedLeadId),
    leadId: savedLeadId ? String(savedLeadId) : null,
    emailDelivered,
    customerEmailDelivered,
  };
}
