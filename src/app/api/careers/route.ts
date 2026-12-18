import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { getDb } from "@/lib/mongodb";
import { uploadMediaBuffer } from "@/lib/cloudinary";
import { getCmsContent } from "@/lib/cms";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_RESUME_EXT = /\.(pdf|doc|docx|rtf|txt)$/i;
const ALLOWED_PHOTO_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

function escapeHtml(input: string): string {
  return String(input || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    const firstName = String(formData.get("firstName") || "").trim();
    const lastName = String(formData.get("lastName") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const address = String(formData.get("address") || "").trim();
    const cityStateZip = String(formData.get("cityStateZip") || "").trim();
    const yearsExperience = String(formData.get("yearsExperience") || "").trim();
    const earliestStart = String(formData.get("earliestStart") || "").trim();
    const driversLicense = String(formData.get("driversLicense") || "").trim();
    const reliableVehicle = String(formData.get("reliableVehicle") || "").trim();
    const ownTools = String(formData.get("ownTools") || "").trim();
    const workAuthorized = String(formData.get("workAuthorized") || "").trim();
    const backgroundCheck = String(formData.get("backgroundCheck") || "").trim();
    const experienceSummary = String(formData.get("experienceSummary") || "").trim();
    const references = String(formData.get("references") || "").trim();
    const whyJoin = String(formData.get("whyJoin") || "").trim();

    if (!firstName || !lastName || !email || !phone) {
      return NextResponse.json(
        {
          ok: false,
          message: "Please complete all required personal & contact fields.",
        },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { ok: false, message: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    // Parse structured 1-5 skill ratings
    let skillRatings: Record<string, number> = {};
    const rawSkills = String(formData.get("skillRatings") || "{}");
    try {
      const parsed = JSON.parse(rawSkills);
      if (parsed && typeof parsed === "object") {
        for (const [k, v] of Object.entries(parsed)) {
          const num = Number(v);
          if (num >= 1 && num <= 5) {
            skillRatings[String(k).slice(0, 120)] = Math.round(num);
          }
        }
      }
    } catch {
      skillRatings = {};
    }

    const ratingVals = Object.values(skillRatings);
    const averageSkillScore = ratingVals.length
      ? Number(
          (ratingVals.reduce((a, b) => a + b, 0) / ratingVals.length).toFixed(2)
        )
      : 0;

    // Upload Resume to Cloudinary (persistent storage)
    let resumeAsset: {
      url: string;
      publicId: string;
      fileName: string;
      bytes: number;
    } | null = null;
    const resumeFile = formData.get("resume");
    if (resumeFile instanceof File && resumeFile.size > 0) {
      if (resumeFile.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { ok: false, message: "Resume file must be under 10 MB." },
          { status: 400 }
        );
      }
      if (!ALLOWED_RESUME_EXT.test(resumeFile.name)) {
        return NextResponse.json(
          {
            ok: false,
            message: "Resume must be a PDF, DOC, DOCX, RTF, or TXT file.",
          },
          { status: 400 }
        );
      }
      const buf = Buffer.from(await resumeFile.arrayBuffer());
      const uploaded = await uploadMediaBuffer(buf, {
        folder: "nextlevelhandy/careers/resumes",
        resourceType: "raw",
        publicId: `${Date.now()}_${resumeFile.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`,
      });
      resumeAsset = {
        url: uploaded.secure_url,
        publicId: uploaded.public_id,
        fileName: resumeFile.name,
        bytes: resumeFile.size,
      };
    }

    // Upload Work Photos to Cloudinary (up to 5 photos)
    const photoAssets: {
      url: string;
      publicId: string;
      fileName: string;
      bytes: number;
    }[] = [];
    const photoFiles = formData
      .getAll("photos")
      .filter((f): f is File => f instanceof File && f.size > 0)
      .slice(0, 5);

    for (const pf of photoFiles) {
      if (pf.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { ok: false, message: `Photo "${pf.name}" exceeds the 10 MB limit.` },
          { status: 400 }
        );
      }
      if (pf.type && !ALLOWED_PHOTO_TYPES.has(pf.type)) {
        return NextResponse.json(
          {
            ok: false,
            message: `Photo "${pf.name}" must be JPG, PNG, or WEBP.`,
          },
          { status: 400 }
        );
      }
      const buf = Buffer.from(await pf.arrayBuffer());
      const uploaded = await uploadMediaBuffer(buf, {
        folder: "nextlevelhandy/careers/photos",
        resourceType: "image",
      });
      photoAssets.push({
        url: uploaded.secure_url,
        publicId: uploaded.public_id,
        fileName: pf.name,
        bytes: pf.size,
      });
    }

    const applicationDoc = {
      position: "Handyman",
      firstName,
      lastName,
      fullName: `${firstName} ${lastName}`,
      email,
      phone,
      address,
      cityStateZip,
      yearsExperience,
      earliestStart,
      driversLicense,
      reliableVehicle,
      ownTools,
      workAuthorized,
      backgroundCheck,
      experienceSummary,
      references,
      whyJoin,
      skillRatings,
      averageSkillScore,
      resume: resumeAsset,
      photos: photoAssets,
      status: "new",
      notes: "",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Save to MongoDB Atlas
    const db = await getDb();
    const inserted = await db
      .collection("career_applications")
      .insertOne(applicationDoc);

    // Email completed application to thenextlevelhandymanllc@gmail.com (and CC agency if configured)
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
        const cms = await getCmsContent();
        const fromEmail = process.env.CONTACT_FROM_EMAIL || smtpUser;
        const careerTo =
          cms.business.email ||
          process.env.CAREERS_TO_EMAIL ||
          "thenextlevelhandymanllc@gmail.com";
        const ccEmail =
          process.env.CONTACT_TO_EMAIL &&
          process.env.CONTACT_TO_EMAIL.toLowerCase() !== careerTo.toLowerCase()
            ? process.env.CONTACT_TO_EMAIL
            : undefined;

        const skillRowsHtml = Object.entries(skillRatings)
          .map(
            ([task, score]) => `
            <tr>
              <td style="padding:8px 12px;border-bottom:1px solid #E2E8F0;font-size:13px;color:#0F172A;">${escapeHtml(task)}</td>
              <td style="padding:8px 12px;border-bottom:1px solid #E2E8F0;font-size:13px;font-weight:800;color:#FF6B00;text-align:right;">${score} / 5</td>
            </tr>`
          )
          .join("");

        const photoLinksHtml = photoAssets.length
          ? photoAssets
              .map(
                (p, idx) =>
                  `<a href="${escapeHtml(p.url)}" style="display:inline-block;margin:4px 8px 4px 0;color:#FF6B00;font-weight:700;">Work Photo ${idx + 1} ↗</a>`
              )
              .join("")
          : "None uploaded";

        const html = `
          <!doctype html>
          <html>
            <body style="margin:0;padding:24px;background:#F1F5F9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:680px;margin:0 auto;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid #E2E8F0;">
                <tr>
                  <td style="background:#0F172A;padding:24px 28px;border-bottom:4px solid #FF6B00;">
                    <div style="font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#FF8C38;">New Handyman Job Application</div>
                    <div style="font-size:22px;font-weight:800;color:#FFFFFF;margin-top:4px;">${escapeHtml(firstName)} ${escapeHtml(lastName)}</div>
                    <div style="font-size:13px;color:#CBD5E1;margin-top:4px;">Avg Skill Score: <strong style="color:#FF8C38;">${averageSkillScore} / 5</strong> · Experience: ${escapeHtml(yearsExperience || "Not specified")}</div>
                  </td>
                </tr>
                <tr>
                  <td style="padding:24px 28px;font-size:14px;color:#0F172A;line-height:1.6;">
                    <p><strong>Email:</strong> ${escapeHtml(email)}<br/>
                    <strong>Phone:</strong> ${escapeHtml(phone)}<br/>
                    <strong>Address:</strong> ${escapeHtml(address)} ${escapeHtml(cityStateZip)}<br/>
                    <strong>Earliest Start:</strong> ${escapeHtml(earliestStart || "Flexible")}<br/>
                    <strong>Driver's License:</strong> ${escapeHtml(driversLicense)} | <strong>Vehicle:</strong> ${escapeHtml(reliableVehicle)} | <strong>Own Tools:</strong> ${escapeHtml(ownTools)}<br/>
                    <strong>US Work Auth:</strong> ${escapeHtml(workAuthorized)} | <strong>Background Check Consent:</strong> ${escapeHtml(backgroundCheck)}</p>

                    <p><strong>Experience Summary:</strong><br/>${escapeHtml(experienceSummary || "—").replace(/\n/g, "<br/>")}</p>
                    <p><strong>References:</strong><br/>${escapeHtml(references || "—").replace(/\n/g, "<br/>")}</p>
                    <p><strong>Why They Want to Join:</strong><br/>${escapeHtml(whyJoin || "—").replace(/\n/g, "<br/>")}</p>

                    <p><strong>Resume:</strong> ${
                      resumeAsset
                        ? `<a href="${escapeHtml(resumeAsset.url)}" style="color:#FF6B00;font-weight:700;">Download ${escapeHtml(resumeAsset.fileName)} ↗</a>`
                        : "None uploaded"
                    }<br/>
                    <strong>Work Photos:</strong> ${photoLinksHtml}</p>

                    <h3 style="margin:20px 0 10px;font-size:15px;color:#0F172A;">Handyman Skill Self-Ratings (1–5)</h3>
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #E2E8F0;border-radius:10px;border-collapse:collapse;">
                      ${skillRowsHtml}
                    </table>
                  </td>
                </tr>
              </table>
            </body>
          </html>
        `;

        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: smtpPort,
          secure: smtpSecure,
          auth: { user: smtpUser, pass: smtpPass },
        });

        await transporter.sendMail({
          from: `"The Next Level Handyman Careers" <${fromEmail}>`,
          to: careerTo,
          cc: ccEmail,
          replyTo: email,
          subject: `[Careers Application] Handyman — ${firstName} ${lastName} (Avg ${averageSkillScore}/5)`,
          html,
        });
      } catch (mailErr) {
        console.error("Careers application email error:", mailErr);
      }
    }

    return NextResponse.json({
      ok: true,
      id: String(inserted.insertedId),
      message:
        "Thank you for applying! Your Handyman application has been submitted and saved for review.",
    });
  } catch (err) {
    console.error("Careers submission error:", err);
    return NextResponse.json(
      {
        ok: false,
        message:
          "We could not submit your application right now. Please try again or call (815) 401-2059.",
      },
      { status: 500 }
    );
  }
}
