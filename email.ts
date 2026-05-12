      </td>
    </tr>

    <!-- PICKUP INSTRUCTIONS -->
    <tr>
      <td style="padding:0 40px;">
        <h2 style="font-size:13px;font-weight:700;color:#0f2d5e;text-transform:uppercase;letter-spacing:1px;margin:0 0 12px;">Pickup Instructions</h2>
        <div style="background:#eff6ff;border-left:4px solid #1a4a8a;border-radius:0 8px 8px 0;padding:14px 18px;margin-bottom:12px;">
          <p style="font-size:14px;color:#1a2e4a;margin:0 0 8px;">
            ${pickupAddr === DEFAULT_PICKUP_ADDRESS
              ? "Your driver will meet you at the designated pickup point. Please be ready <strong>5 minutes before</strong> your scheduled time."
              : "Your driver will meet you at your requested pickup location. Please be ready <strong>5 minutes before</strong> your scheduled time. Our team will confirm exact details closer to your tour date."}
          </p>
          <a href="${mapsUrl}" target="_blank" style="font-size:13px;color:#1a4a8a;font-weight:600;text-decoration:none;">📍 View on Google Maps →</a>
        </div>
        <hr style="border:none;border-top:1px solid #e5e7eb;margin:20px 0;">
      </td>
    </tr>

    <!-- CONTACT -->
    <tr>
      <td style="padding:0 40px;">
        <h2 style="font-size:13px;font-weight:700;color:#0f2d5e;text-transform:uppercase;letter-spacing:1px;margin:0 0 12px;">Contact</h2>
        <p style="font-size:14px;color:#374151;margin:0 0 6px;">
          ✉️ <a href="mailto:${BUSINESS_EMAIL}" style="color:#1a4a8a;text-decoration:none;">${BUSINESS_EMAIL}</a>
        </p>
        <p style="font-size:14px;color:#374151;margin:0 0 0;">
          📞 <a href="tel:${BUSINESS_PHONE}" style="color:#1a4a8a;text-decoration:none;">${BUSINESS_PHONE}</a>
          <span style="font-size:12px;color:#9ca3af;"> (WhatsApp available)</span>
        </p>
        <hr style="border:none;border-top:1px solid #e5e7eb;margin:20px 0;">
      </td>
    </tr>

    <!-- CANCELLATION POLICY -->
    <tr>
      <td style="padding:0 40px;">
        <h2 style="font-size:13px;font-weight:700;color:#0f2d5e;text-transform:uppercase;letter-spacing:1px;margin:0 0 12px;">Cancellation Policy</h2>
        <table width="100%" cellpadding="0" cellspacing="0" style="font-size:13px;color:#6b7280;">
          <tr>
            <td style="padding:4px 0;vertical-align:top;width:24px;">✅</td>
            <td style="padding:4px 0;"><strong style="color:#065f46;">Full refund</strong> — cancellations made 48+ hours before the tour date</td>
          </tr>
          <tr>
            <td style="padding:4px 0;vertical-align:top;">⚠️</td>
            <td style="padding:4px 0;"><strong style="color:#b45309;">50% refund</strong> — cancellations made 24–48 hours before the tour date</td>
          </tr>
          <tr>
            <td style="padding:4px 0;vertical-align:top;">❌</td>
            <td style="padding:4px 0;"><strong style="color:#991b1b;">No refund</strong> — cancellations within 24 hours or no-shows</td>
          </tr>
          <tr>
            <td style="padding:4px 0;vertical-align:top;">🌧️</td>
            <td style="padding:4px 0;">We reserve the right to cancel due to severe weather — a <strong>full refund</strong> will be issued</td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- FOOTER -->
    <tr>
      <td style="background:#0f2d5e;padding:24px 40px;text-align:center;margin-top:28px;">
        <p style="color:#ffffff;font-size:15px;font-weight:600;margin:0 0 6px;">Thank you for choosing Guided NZ</p>
        <p style="color:#a8c4e0;font-size:12px;margin:0;">© ${new Date().getFullYear()} Guided NZ Tours &amp; Transfers · Queenstown, New Zealand</p>
      </td>
    </tr>

  </table>
  </td></tr>
</table>
</body>
</html>`;
}

// ─── 24hr Reminder Email ───────────────────────────────────────────────────────
export function buildReminderHtml(d: BookingEmailData): string {
  const pickupAddr = d.pickupLocation || DEFAULT_PICKUP_ADDRESS;
  const mapsUrl = pickupAddr === DEFAULT_PICKUP_ADDRESS
    ? MAPS_LINK
    : `https://maps.google.com/?q=${encodeURIComponent(pickupAddr)}`;
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f0f4f8;font-family:'Segoe UI',Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f4f8;padding:32px 16px;">
  <tr><td align="center">
  <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.10);">
    <tr>
      <td style="background:linear-gradient(135deg,#0f2d5e 0%,#1a4a8a 100%);padding:32px 40px;text-align:center;">
        <img src="${LOGO_URL}" alt="Guided NZ Tours" style="height:48px;max-width:200px;object-fit:contain;display:block;margin:0 auto 16px;" />
        <h1 style="color:#ffffff;font-size:22px;margin:0 0 4px;">🌄 Your Tour is Tomorrow!</h1>
        <p style="color:#a8c4e0;font-size:14px;margin:0;">${d.productName} · ${formatDate(d.bookingDate)}</p>
      </td>
    </tr>
    <tr>
      <td style="padding:28px 40px;">
        <p style="font-size:15px;color:#374151;margin:0 0 20px;">Hi <strong>${d.customerName}</strong>, just a friendly reminder — your tour is <strong>tomorrow</strong>!</p>
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#eff6ff;border-radius:10px;padding:20px;font-size:14px;margin-bottom:20px;">
          <tr><td style="color:#6b7280;padding:5px 0;width:40%;">Pickup Time</td><td style="color:#1a4a8a;font-weight:700;font-size:18px;padding:5px 0;">⏰ ${d.pickupTime || "TBC"}</td></tr>
          <tr><td style="color:#6b7280;padding:5px 0;">Pickup Location</td><td style="color:#1a2e4a;font-weight:600;padding:5px 0;">${pickupAddr}</td></tr>
          <tr><td style="color:#6b7280;padding:5px 0;">Booking Ref</td><td style="color:#1a4a8a;font-weight:700;padding:5px 0;">${d.referenceCode}</td></tr>
          ${d.driverName ? `<tr><td style="color:#6b7280;padding:5px 0;">Driver</td><td style="color:#1a2e4a;font-weight:600;padding:5px 0;">${d.driverName}</td></tr>` : ""}
          ${d.vehicleDescription ? `<tr><td style="color:#6b7280;padding:5px 0;">Vehicle</td><td style="color:#1a2e4a;font-weight:600;padding:5px 0;">${d.vehicleDescription}</td></tr>` : ""}
          ${d.vehiclePlate ? `<tr><td style="color:#6b7280;padding:5px 0;">Registration</td><td style="color:#1a2e4a;font-weight:600;padding:5px 0;">${d.vehiclePlate}</td></tr>` : ""}
        </table>
        <a href="${mapsUrl}" target="_blank" style="display:inline-block;background:#1a4a8a;color:#ffffff;padding:11px 24px;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;margin-bottom:20px;">📍 View Pickup on Google Maps →</a>
        <div style="background:#fef3c7;border-radius:8px;padding:14px 18px;margin-bottom:20px;">
          <p style="color:#92400e;font-size:13px;margin:0;">🌤️ <strong>Weather tip:</strong> Dress in layers — New Zealand weather can change quickly. Bring a light jacket and sunscreen.</p>
        </div>
        <p style="font-size:14px;color:#374151;margin:0 0 6px;"><strong>Driver contact:</strong></p>
        <p style="font-size:14px;color:#374151;margin:0;">📞 <a href="tel:${BUSINESS_PHONE}" style="color:#1a4a8a;">${BUSINESS_PHONE}</a> (WhatsApp available)</p>
        <hr style="border:none;border-top:1px solid #e5e7eb;margin:20px 0;">
        <p style="font-size:13px;color:#9ca3af;margin:0;">Cancellations within 24 hours are non-refundable. Please contact us immediately if you need to make changes.</p>
      </td>
    </tr>
    <tr>
      <td style="background:#0f2d5e;padding:20px 40px;text-align:center;">
        <p style="color:#ffffff;font-size:14px;font-weight:600;margin:0 0 4px;">Thank you for choosing Guided NZ</p>
        <p style="color:#a8c4e0;font-size:12px;margin:0;">© ${new Date().getFullYear()} Guided NZ Tours &amp; Transfers · Queenstown, New Zealand</p>
      </td>
    </tr>
  </table>
  </td></tr>
</table>
</body></html>`;
}

// ─── Business notification email (copy to hello@guidednz.com) ─────────────────
function buildBusinessNotificationHtml(d: BookingEmailData): string {
  const isDeposit = d.paymentType === "deposit";
  const balanceRemaining = isDeposit ? +(d.totalPrice - d.amountPaid).toFixed(2) : 0;
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f0f4f8;font-family:'Segoe UI',Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f4f8;padding:32px 16px;">
  <tr><td align="center">
  <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.10);">
    <tr>
      <td style="background:linear-gradient(135deg,#0f2d5e 0%,#1a4a8a 100%);padding:24px 40px;text-align:center;">
        <h1 style="color:#ffffff;font-size:20px;margin:0 0 4px;">🎉 New Booking Received</h1>
        <p style="color:#a8c4e0;font-size:14px;margin:0;">Ref: ${d.referenceCode}</p>
      </td>
    </tr>
    <tr>
      <td style="padding:28px 40px;">
        <table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;">
          <tr><td style="color:#6b7280;padding:5px 0;width:40%;">Customer</td><td style="color:#1a2e4a;font-weight:600;padding:5px 0;">${d.customerName} (${d.customerEmail})</td></tr>
          ${d.customerPhone ? `<tr><td style="color:#6b7280;padding:5px 0;">Phone</td><td style="color:#1a2e4a;font-weight:600;padding:5px 0;">${d.customerPhone}</td></tr>` : ""}
          <tr><td style="color:#6b7280;padding:5px 0;">Service</td><td style="color:#1a2e4a;font-weight:600;padding:5px 0;">${d.productName}</td></tr>
          <tr><td style="color:#6b7280;padding:5px 0;">Tour Date</td><td style="color:#1a2e4a;font-weight:600;padding:5px 0;">${formatDate(d.bookingDate)}</td></tr>
          <tr><td style="color:#6b7280;padding:5px 0;">Pickup Time</td><td style="color:#1a2e4a;font-weight:600;padding:5px 0;">${d.pickupTime || "TBC"}</td></tr>
          <tr><td style="color:#6b7280;padding:5px 0;">Pickup Location</td><td style="color:#1a2e4a;font-weight:600;padding:5px 0;">${d.pickupLocation || DEFAULT_PICKUP_ADDRESS}</td></tr>
          <tr><td style="color:#6b7280;padding:5px 0;">Passengers</td><td style="color:#1a2e4a;font-weight:600;padding:5px 0;">${d.numberOfPassengers}</td></tr>
          <tr><td style="color:#6b7280;padding:5px 0;">Total Price</td><td style="color:#1a2e4a;font-weight:600;padding:5px 0;">${formatNZD(d.totalPrice)}</td></tr>
          <tr><td style="color:#6b7280;padding:5px 0;">Payment</td><td style="color:#065f46;font-weight:700;padding:5px 0;">${isDeposit ? `Deposit ${formatNZD(d.amountPaid)} paid — balance ${formatNZD(balanceRemaining)} due on arrival` : `Full payment ${formatNZD(d.amountPaid)} received`}</td></tr>
          ${d.stripePaymentIntentId ? `<tr><td style="color:#6b7280;padding:5px 0;">Stripe Ref</td><td style="color:#9ca3af;font-size:12px;padding:5px 0;">${d.stripePaymentIntentId}</td></tr>` : ""}
          ${d.driverName ? `<tr><td style="color:#6b7280;padding:5px 0;">Driver</td><td style="color:#1a2e4a;font-weight:600;padding:5px 0;">${d.driverName}</td></tr>` : ""}
          ${d.vehicleDescription ? `<tr><td style="color:#6b7280;padding:5px 0;">Vehicle</td><td style="color:#1a2e4a;font-weight:600;padding:5px 0;">${d.vehicleDescription}</td></tr>` : ""}
          ${d.vehiclePlate ? `<tr><td style="color:#6b7280;padding:5px 0;">Rego</td><td style="color:#1a2e4a;font-weight:600;padding:5px 0;">${d.vehiclePlate}</td></tr>` : ""}
          ${d.notes ? `<tr><td style="color:#6b7280;padding:5px 0;vertical-align:top;">Special Requests</td><td style="color:#1a2e4a;font-weight:600;padding:5px 0;white-space:pre-wrap;">${d.notes}</td></tr>` : ""}
        </table>
      </td>
    </tr>
    <tr>
      <td style="background:#0f2d5e;padding:16px 40px;text-align:center;">
        <p style="color:#a8c4e0;font-size:12px;margin:0;">Guided NZ Tours &amp; Transfers · Admin Notification</p>
      </td>
    </tr>
  </table>
  </td></tr>
</table>
</body></html>`;
}

// ─── Send Email via Resend ─────────────────────────────────────────────────────
export async function sendEmail(opts: {
  to: string | string[];
  subject: string;
  html: string;
  attachments?: Array<{ filename: string; content: string | Buffer; contentType?: string }>;
}): Promise<boolean> {
  const resend = getResendClient();
  if (!resend) {
    console.log(`[Email] SKIPPED (no API key) → ${Array.isArray(opts.to) ? opts.to.join(", ") : opts.to} | ${opts.subject}`);
    return false;
  }
  try {
    const { error } = await resend.emails.send({
      from: FROM_ADDRESS,
      to: Array.isArray(opts.to) ? opts.to : [opts.to],
      subject: opts.subject,
      html: opts.html,
      attachments: opts.attachments?.map(a => {
        // Resend API expects content as a base64 string (per official examples).
        // Also pass contentType so email clients recognise the file type.
        const base64Content = Buffer.isBuffer(a.content)
          ? a.content.toString("base64")
          : a.content; // assume already base64 if string
        return {
          filename: a.filename,
          content: base64Content,
          ...(a.contentType ? { contentType: a.contentType } : {}),
        };
      }),
    });
    if (error) {
      console.error("[Email] Resend error:", error);
      return false;
    }
    console.log(`[Email] Sent → ${Array.isArray(opts.to) ? opts.to.join(", ") : opts.to} | ${opts.subject}`);
    return true;
  } catch (err) {
    console.error("[Email] Exception:", err);
    return false;
  }
}

// ─── Send all booking emails after payment ────────────────────────────────────
export async function sendBookingConfirmationEmails(d: BookingEmailData): Promise<void> {
  const confirmHtml = buildConfirmationReceiptHtml(d);
  const bizHtml = buildBusinessNotificationHtml(d);

  // 1. Combined confirmation + receipt to customer (with HTML attachment as "PDF")
  await sendEmail({
    to: d.customerEmail,
    subject: `Booking Confirmed: ${d.referenceCode} — ${d.productName}`,
    html: confirmHtml,
    attachments: [{
      filename: `GuidedNZ-Booking-${d.referenceCode}.html`,
      content: confirmHtml,
    }],
  });

  // 2. Business notification copy to hello@guidednz.com
  await sendEmail({
    to: BUSINESS_EMAIL,
    subject: `New Booking: ${d.referenceCode} — ${d.customerName} · ${d.productName}`,
    html: bizHtml,
  });
}

// ─── Send 24hr reminder email ──────────────────────────────────────────────────
export async function sendReminderEmail(d: BookingEmailData): Promise<boolean> {
  return sendEmail({
    to: d.customerEmail,
    subject: `Reminder: Your tour is tomorrow! — ${d.productName}`,
    html: buildReminderHtml(d),
  });
}

// ─── Generic Admin Notification Email ─────────────────────────────────────────
/**
 * Sends a plain admin notification email to hello@guidednz.com.
 * Use this alongside notifyOwner() so alerts reach the business inbox.
 */
export async function sendAdminNotificationEmail(opts: {
  title: string;
  content: string;
}): Promise<void> {
  const rows = opts.content
    .split("\n")
    .map((line) => {
      const colonIdx = line.indexOf(":");
      if (colonIdx > 0 && colonIdx < 40) {
        const label = line.slice(0, colonIdx).trim();