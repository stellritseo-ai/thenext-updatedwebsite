import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { getDb } from "@/lib/mongodb";
import { uploadMediaBuffer } from "@/lib/cloudinary";
import { getCmsContent } from "@/lib/cms";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_IMAGE_EXT = /\.(jpe?g|png|webp|heic|heif)$/i;
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB per photo
const MAX_PHOTOS = 10;

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function cleanStr(val: FormDataEntryValue | null, maxLen = 500): string {
  return String(val ?? "")
    .replace(/\u0000/g, "")
    .trim()
    .slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export async function POST(request: Request) {
  try {
    const fd = await request.formData();

    const firstName = cleanStr(fd.get("firstName"), 100);
    const lastName = cleanStr(fd.get("lastName"), 100);
    const phone = cleanStr(fd.get("phone"), 40);
    const email = cleanStr(fd.get("email"), 120);
    const streetAddress = cleanStr(fd.get("streetAddress"), 160);
    const unit = cleanStr(fd.get("unit"), 60);
    const city = cleanStr(fd.get("city"), 80);
    const state = cleanStr(fd.get("state"), 20) || "IL";
    const zipCode = cleanStr(fd.get("zipCode"), 20);
    const smsConsent = cleanStr(fd.get("smsConsent"), 10) === "true";

    const categoryName = cleanStr(fd.get("categoryName"), 120);
    const subcategoryName = cleanStr(fd.get("subcategoryName"), 120);
    const serviceName = cleanStr(fd.get("serviceName"), 200);
    const servicePriceFormatted = cleanStr(fd.get("servicePriceFormatted"), 40);
    const serviceDescription = cleanStr(fd.get("serviceDescription"), 2000);
    const additionalDetails = cleanStr(fd.get("additionalDetails"), 2000);
    const preferredDate = cleanStr(fd.get("preferredDate"), 40);
    const arrivalWindow = cleanStr(fd.get("arrivalWindow"), 80);
    const pageUrl = cleanStr(fd.get("pageUrl"), 500) || "/";

    if (!firstName || !lastName || !phone || !email || !streetAddress || !city || !zipCode) {
      return NextResponse.json(
        { ok: false, message: "Please fill out all required contact and address fields." },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { ok: false, message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!serviceName) {
      return NextResponse.json(
        { ok: false, message: "Please select a service to book." },
        { status: 400 }
      );
    }

    // Upload optional photos permanently to Cloudinary
    const photoEntries = fd.getAll("photos");
    const uploadedPhotos: { url: string; fileName: string; publicId: string }[] = [];

    for (const entry of photoEntries.slice(0, MAX_PHOTOS)) {
      if (!(entry instanceof File) || entry.size === 0) continue;
      if (entry.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { ok: false, message: `Photo "${entry.name}" exceeds the 10 MB limit.` },
          { status: 400 }
        );
      }
      if (!entry.type.startsWith("image/") && !ALLOWED_IMAGE_EXT.test(entry.name)) {
        return NextResponse.json(
          { ok: false, message: `File "${entry.name}" must be an image (JPG, PNG, WEBP, HEIC).` },
          { status: 400 }
        );
      }
      if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY) {
        try {
          const buf = Buffer.from(await entry.arrayBuffer());
          const uploaded = await uploadMediaBuffer(buf, {
            folder: "nextlevelhandy/bookings",
            resourceType: "image",
          });
          uploadedPhotos.push({
            url: uploaded.secure_url,
            fileName: entry.name.slice(0, 120),
            publicId: uploaded.public_id,
          });
        } catch (uploadErr) {
          console.error("Booking photo Cloudinary upload error:", uploadErr);
        }
      }
    }

    const fullName = `${firstName} ${lastName}`.trim();
    const fullAddress = [
      unit ? `${streetAddress}, ${unit}` : streetAddress,
      `${city}, ${state} ${zipCode}`,
    ]
      .filter(Boolean)
      .join(", ");

    const categoryPath = [categoryName, subcategoryName].filter(Boolean).join(" › ");

    const breakdownLines = [
      `• ${serviceName} — ${servicePriceFormatted || "$0.00"}`,
      categoryPath ? `Category: ${categoryPath}` : "",
      serviceDescription ? `Scope: ${serviceDescription}` : "",
      `Subtotal: ${servicePriceFormatted || "$0.00"}`,
      `Tax (0%): $0.00`,
      `Estimated Total: ${servicePriceFormatted || "$0.00"}`,
    ]
      .filter(Boolean)
      .join("\n");

    const fields = [
      { label: "Full Name", value: fullName },
      { label: "Phone Number", value: phone },
      { label: "Email Address", value: email },
      { label: "Service Location", value: fullAddress },
      ...(preferredDate ? [{ label: "Preferred Date", value: preferredDate }] : []),
      ...(arrivalWindow ? [{ label: "Preferred Time Window", value: `${arrivalWindow} (CST)` }] : []),
      { label: "Selected Services", value: serviceName },
      { label: "Estimated Total", value: servicePriceFormatted || "Quoted" },
      { label: "Quote Breakdown", value: breakdownLines },
      ...(additionalDetails ? [{ label: "Additional Details", value: additionalDetails }] : []),
      { label: "SMS Marketing Consent", value: smsConsent ? "Yes — opted in" : "No" },
      ...(uploadedPhotos.length > 0
        ? [
            {
              label: "Uploaded Photos",
              value: uploadedPhotos.map((p, i) => `Photo ${i + 1}: ${p.url}`).join("\n"),
            },
          ]
        : []),
    ];

    const cms = await getCmsContent();
    const sitePhone = cms.business.phoneDisplay || "(815) 401-2059";
    const sitePhoneHref = cms.business.phoneHref || "tel:+18154012059";
    const siteEmail = cms.business.email || "";

    const smtpHost = process.env.SMTP_HOST || "smtppro.zoho.com";
    const smtpPort = Number(process.env.SMTP_PORT || "465");
    const smtpSecure =
      process.env.SMTP_SECURE !== undefined
        ? process.env.SMTP_SECURE === "true"
        : smtpPort === 465;
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    const fromEmail = process.env.CONTACT_FROM_EMAIL || smtpUser;
    const toEmail = siteEmail || process.env.CONTACT_TO_EMAIL || "jack@stellrit.com";
    const ccEmail =
      process.env.CONTACT_TO_EMAIL &&
      process.env.CONTACT_TO_EMAIL.toLowerCase() !== toEmail.toLowerCase()
        ? process.env.CONTACT_TO_EMAIL
        : undefined;

    // 1. Save to MongoDB Atlas leads collection so it appears LIVE in /admin -> Quote Bookings & Form Submissions
    let savedLeadId: unknown = null;
    if (process.env.MONGODB_URI) {
      try {
        const db = await getDb();
        const insertRes = await db.collection("leads").insertOne({
          formName: "Online Service Booking",
          pageUrl,
          visitorName: fullName,
          visitorPhone: phone,
          visitorEmail: email,
          service: serviceName,
          message: additionalDetails || `${serviceName} (${servicePriceFormatted})`,
          replyTo: email,
          fields,
          photos: uploadedPhotos,
          deliveredTo: toEmail,
          emailDelivered: false,
          status: "new",
          isRead: false,
          notes: "",
          createdAt: new Date(),
          updatedAt: new Date(),
        });
        savedLeadId = insertRes.insertedId;
      } catch (dbErr) {
        console.error("MongoDB online booking save error:", dbErr);
      }
    }

    // 2. Deliver formatted email notifications via Zoho SMTP (Admin + Customer Confirmation)
    let emailDelivered = false;
    let customerEmailDelivered = false;
    let emailError: string | null = null;

    if (smtpUser && smtpPass && fromEmail) {
      try {
        const submittedAt = new Date().toLocaleString("en-US", {
          timeZone: "America/Chicago",
          dateStyle: "medium",
          timeStyle: "short",
        });

        const htmlRows = fields
          .map(
            (r) => `
          <tr>
            <td style="padding:12px 16px;border-bottom:1px solid #E2E8F0;width:32%;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#475569;vertical-align:top;background:#F8FAFC;">
              ${escapeHtml(r.label)}
            </td>
            <td style="padding:12px 16px;border-bottom:1px solid #E2E8F0;font-size:14px;line-height:1.6;color:#0F172A;vertical-align:top;white-space:pre-wrap;">
              ${escapeHtml(r.value)}
            </td>
          </tr>`
          )
          .join("");

        const photoGalleryHtml =
          uploadedPhotos.length > 0
            ? `<div style="margin-top:18px;">
                <div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#475569;margin-bottom:8px;">Customer Uploaded Photos (${uploadedPhotos.length})</div>
                ${uploadedPhotos
                  .map(
                    (p) =>
                      `<a href="${escapeHtml(p.url)}" target="_blank" style="display:inline-block;margin:0 8px 8px 0;"><img src="${escapeHtml(p.url)}" alt="${escapeHtml(p.fileName)}" width="120" height="90" style="object-fit:cover;border-radius:8px;border:1px solid #E2E8F0;" /></a>`
                  )
                  .join("")}
              </div>`
            : "";

        const adminHtml = `
          <!doctype html>
          <html>
            <body style="margin:0;padding:24px;background:#F1F5F9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:640px;margin:0 auto;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E2E8F0;">
                <tr>
                  <td style="background:#0F172A;padding:24px 28px;border-bottom:4px solid #FF6B00;">
                    <div style="font-size:11px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:#FF8C38;margin-bottom:6px;">
                      The Next Level Handyman LLC · Online Booking
                    </div>
                    <div style="font-size:21px;font-weight:800;color:#FFFFFF;line-height:1.25;">
                      New Appointment Request: ${escapeHtml(serviceName)} (${escapeHtml(servicePriceFormatted)})
                    </div>
                    <div style="font-size:12px;color:#CBD5E1;margin-top:6px;">
                      Received ${escapeHtml(submittedAt)} (Central Time)
                    </div>
                  </td>
                </tr>
                <tr>
                  <td style="padding:24px 28px;">
                    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border:1px solid #E2E8F0;border-radius:10px;border-collapse:collapse;overflow:hidden;">
                      ${htmlRows}
                    </table>
                    ${photoGalleryHtml}
                  </td>
                </tr>
                <tr>
                  <td style="padding:14px 28px;background:#F8FAFC;border-top:1px solid #E2E8F0;font-size:11px;color:#64748B;">
                    Reply directly to this email to reach ${escapeHtml(fullName)} (${escapeHtml(email)}). Also saved live in your Admin Dashboard under Quote Bookings &amp; Form Submissions.
                  </td>
                </tr>
              </table>
            </body>
          </html>
        `;

        const plainText = [
          `New Online Booking — ${serviceName} (${servicePriceFormatted})`,
          `Submitted: ${submittedAt} (CT)`,
          "",
          ...fields.map((f) => `${f.label}: ${f.value}`),
        ].join("\n");

        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: smtpPort,
          secure: smtpSecure,
          auth: { user: smtpUser, pass: smtpPass },
        });

        // 2A. Admin notification email
        await transporter.sendMail({
          from: `"The Next Level Handyman Website" <${fromEmail}>`,
          to: toEmail,
          cc: ccEmail,
          replyTo: email,
          subject: `[Online Booking] ${serviceName} (${servicePriceFormatted}) — ${fullName}`,
          text: plainText,
          html: adminHtml,
        });
        emailDelivered = true;

        // 2B. Customer confirmation email (if different from admin email)
        if (isValidEmail(email) && email.toLowerCase() !== toEmail.toLowerCase()) {
          try {
            const customerHtml = `
              <!doctype html>
              <html>
                <body style="margin:0;padding:24px;background:#F1F5F9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
                  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;margin:0 auto;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E2E8F0;">
                    <tr>
                      <td style="background:#0F172A;padding:24px 28px;border-bottom:4px solid #FF6B00;">
                        <div style="font-size:11px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:#FF8C38;margin-bottom:6px;">
                          The Next Level Handyman LLC · Bradley, IL
                        </div>
                        <div style="font-size:21px;font-weight:800;color:#FFFFFF;line-height:1.25;">
                          Appointment Request Received!
                        </div>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:24px 28px;font-size:14.5px;line-height:1.65;color:#334155;">
                        <p style="margin:0 0 14px;">Hi <strong>${escapeHtml(firstName)}</strong>,</p>
                        <p style="margin:0 0 18px;">Thank you for booking with <strong>The Next Level Handyman LLC</strong>. We have received your appointment request and will confirm shortly during business hours (Monday–Friday, 9 AM–5 PM).</p>
                        <div style="padding:16px 18px;border-radius:12px;background:#F8FAFC;border:1px solid #E2E8F0;margin-bottom:18px;">
                          <div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:#EA580C;margin-bottom:6px;">Booking Summary</div>
                          <div><strong>Service:</strong> ${escapeHtml(serviceName)}</div>
                          <div><strong>Flat-Rate Price:</strong> ${escapeHtml(servicePriceFormatted)} ($0 material markups)</div>
                          ${preferredDate ? `<div><strong>Requested Date:</strong> ${escapeHtml(preferredDate)}</div>` : ""}
                          ${arrivalWindow ? `<div><strong>Arrival Window:</strong> ${escapeHtml(arrivalWindow)} CST</div>` : ""}
                          <div><strong>Location:</strong> ${escapeHtml(fullAddress)}</div>
                        </div>
                        <p style="margin:0;">Need to update your booking or have a quick question? Call Ken directly at <a href="${escapeHtml(sitePhoneHref)}" style="color:#EA580C;font-weight:700;text-decoration:none;">${escapeHtml(sitePhone)}</a>.</p>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:14px 28px;background:#F8FAFC;border-top:1px solid #E2E8F0;font-size:11.5px;color:#64748B;">
                        The Next Level Handyman LLC · 349 S Fulton Ave, Bradley, IL 60915 · ${escapeHtml(sitePhone)}
                      </td>
                    </tr>
                  </table>
                </body>
              </html>
            `;

            await transporter.sendMail({
              from: `"The Next Level Handyman LLC" <${fromEmail}>`,
              to: email,
              replyTo: toEmail,
              subject: `Appointment Request Received — ${serviceName} (${servicePriceFormatted})`,
              text: `Hi ${firstName},\n\nThank you for booking with The Next Level Handyman LLC!\n\nService: ${serviceName}\nPrice: ${servicePriceFormatted}\nRequested Date: ${preferredDate || "TBD"}\nArrival Window: ${arrivalWindow ? arrivalWindow + " CST" : "TBD"}\nLocation: ${fullAddress}\n\nWe will confirm shortly during business hours (Mon-Fri, 9 AM-5 PM). Questions? Call Ken at ${sitePhone}.`,
              html: customerHtml,
            });
            customerEmailDelivered = true;
          } catch (custErr) {
            console.error("Customer confirmation email warning:", custErr);
          }
        }

        if (savedLeadId && process.env.MONGODB_URI) {
          const db = await getDb();
          await db.collection("leads").updateOne(
            { _id: savedLeadId as never },
            {
              $set: {
                emailDelivered: true,
                customerEmailDelivered,
              },
            }
          );
        }
      } catch (mailErr) {
        emailError = mailErr instanceof Error ? mailErr.message : String(mailErr);
        console.error("Online booking SMTP warning (saved to MongoDB):", mailErr);
        if (savedLeadId && process.env.MONGODB_URI) {
          const db = await getDb();
          await db
            .collection("leads")
            .updateOne(
              { _id: savedLeadId as never },
              { $set: { emailError } }
            );
        }
      }
    }

    if (!savedLeadId && !emailDelivered) {
      return NextResponse.json(
        {
          ok: false,
          message:
            `Could not submit your booking right now. Please call ${sitePhone} directly.`,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      id: savedLeadId ? String(savedLeadId) : null,
      emailDelivered,
      customerEmailDelivered,
      photosUploaded: uploadedPhotos.length,
      message: "Your appointment request has been submitted!",
    });
  } catch (err) {
    console.error("Online booking error:", err);
    return NextResponse.json(
      {
        ok: false,
        message:
          "Something went wrong submitting your appointment. Please try again or call (815) 401-2059.",
      },
      { status: 500 }
    );
  }
}
