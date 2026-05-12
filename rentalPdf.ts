/**
 * Rental Agreement PDF Generator
 * Generates a professional PDF of the completed rental agreement and inspection report.
 * Uses pdfkit for server-side PDF generation.
 */
import PDFDocument from "pdfkit";
import https from "https";
import http from "http";

// ─── Helpers ────────────────────────────────────────────────────────────────────

/** Fetch a remote URL and return its content as a Buffer. Returns null on failure. */
async function fetchImageBuffer(url: string): Promise<Buffer | null> {
  return new Promise((resolve) => {
    const mod = url.startsWith("https") ? https : http;
    mod.get(url, (res) => {
      // Follow redirects (up to 3 hops)
      if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        fetchImageBuffer(res.headers.location).then(resolve);
        return;
      }
      const chunks: Buffer[] = [];
      res.on("data", (c: Buffer) => chunks.push(c));
      res.on("end", () => resolve(Buffer.concat(chunks)));
      res.on("error", () => resolve(null));
    }).on("error", () => resolve(null));
  });
}

// ─── Types ──────────────────────────────────────────────────────────────────────

export interface RentalPdfData {
  // Vehicle
  vehicleMake: string;
  vehicleModel: string;
  vehicleYear: number;
  vehicleRegistration: string;
  vehicleBodyStyle: string;
  vehicleFuel: string;
  vehicleTransmission: string;
  vehicleColour?: string | null;

  // Inspection
  inspectionId: number;
  inspectorName: string;
  inspectedAt: number; // UTC ms
  odometerKm: number;
  result: string; // pass / fail
  checklist: Record<string, string>; // key -> working/not_working/na
  notes?: string | null;

  // Rental
  rentalId: number;
  renterName: string;
  renterPhone?: string | null;
  renterAddress?: string | null;
  renterEmail?: string | null;
  licenceNumber?: string | null;
  licenceIssuedIn?: string | null;
  licenceExpiry?: string | null;
  additionalDrivers?: string | null; // JSON string
  startDateTime: string;
  endDateTime: string;
  dailyRateCents: number;
  totalCents: number;
  bondCents: number;
  additionalChargesCents: number;
  roadCondition: string;
  insuranceOption: string;
  ownerSignatureName?: string | null;
  ownerSignatureDate?: string | null;
  ownerSignature?: string | null; // base64 data URL
  renterSignatureName?: string | null;
  renterSignatureDate?: string | null;
  renterSignature?: string | null; // base64 data URL

  // Photos (S3 URLs)
  damagePhotos?: {
    rightSide?: string[];
    leftSide?: string[];
    backFront?: string[];
    interior?: string[];
  } | null;
  licencePhotoFront?: string | null;
  licencePhotoBack?: string | null;
}

const CHECKLIST_LABELS: Record<string, string> = {
  time_wheels: "Time / Wheels",
  fuel_level: "Fuel Level",
  brakes: "Brakes",
  steering: "Steering",
  engine_oil: "Engine Oil",
  engine: "Engine",
  body: "Body",
  licence_plates: "Licence Plates",
  handtruck: "Handtruck",
  glasses: "Glasses",
  wiper_blades: "Wiper Blades",
  wiper_fluids: "Wiper Fluids",
  side_mirrors: "Side Mirrors",
  k10_mirrors: "K10 Mirrors",
  van_spill_first_aid_kit: "Van/Spill/First Aid Kit",
  refrigeration_unit: "Refrigeration unit (on road)",
  reg_insurance_map_passport: "Reg/Insurance/Map Passport",
  headlights: "Headlights",
  turn_signals: "Turn signals",
  marker_lights: "Marker lights",
  tail_brake_lights: "Tail/Brake lights",
};

const INSURANCE_LABELS: Record<string, { name: string; excess: string; desc: string }> = {
  basic: {
    name: "Basic Insurance @ $0.00 Per Day",
    excess: "$3,000 Excess",
    desc: "Standard Motor Vehicle insurance with a $3000 excess payable.",
  },
  peace_of_mind: {
    name: "Peace Of Mind Insurance @ $32 Per Day",
    excess: "$250 Excess",
    desc: "Collision Damage Waiver, Theft Waiver, Third Party Liability - $250 NZD Excess.",
  },
  reduce_risk: {
    name: "Reduce Risk Insurance @ $25.00 Per Day",
    excess: "$750 Excess",
    desc: "Collision Damage Waiver, Theft, Third Party Liability - 750 NZD Excess.",
  },
};

function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString("en-NZ", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

function formatTimestamp(ms: number): string {
  return new Date(ms).toLocaleDateString("en-NZ", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function statusSymbol(status: string): string {
  if (status === "working") return "✓ Working";
  if (status === "not_working") return "✗ Not Working";
  return "— N/A";
}

// ─── Pre-fetch all photos ────────────────────────────────────────────────────────

/** Pre-fetch all photo URLs and return a map of url → Buffer (null on failure). */
async function prefetchPhotos(data: RentalPdfData): Promise<Map<string, Buffer>> {
  const urls: string[] = [];

  // Damage photos
  if (data.damagePhotos) {
    for (const group of Object.values(data.damagePhotos)) {
      if (Array.isArray(group)) urls.push(...group.filter(Boolean));
    }
  }

  // Licence photos
  if (data.licencePhotoFront) urls.push(data.licencePhotoFront);
  if (data.licencePhotoBack) urls.push(data.licencePhotoBack);

  // Additional driver licence photos
  if (data.additionalDrivers) {
    try {
      const drivers = JSON.parse(data.additionalDrivers);
      if (Array.isArray(drivers)) {
        for (const d of drivers) {
          if (d.licencePhotoFront) urls.push(d.licencePhotoFront);
          if (d.licencePhotoBack) urls.push(d.licencePhotoBack);
        }
      }
    } catch { /* ignore */ }
  }

  const unique = Array.from(new Set(urls));
  const results = await Promise.all(
    unique.map(async (url) => [url, await fetchImageBuffer(url)] as [string, Buffer | null])
  );
  const map = new Map<string, Buffer>();
  for (const [url, buf] of results) {
    if (buf) map.set(url, buf);
  }
  return map;
}

// ─── PDF Generation ─────────────────────────────────────────────────────────────

export async function generateRentalAgreementPdf(data: RentalPdfData): Promise<Buffer> {
  // Pre-fetch all remote photos before starting the synchronous PDF stream
  const photoBuffers = await prefetchPhotos(data);

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margins: { top: 50, bottom: 50, left: 50, right: 50 },
      info: {
        Title: `Rental Agreement #${data.rentalId}`,
        Author: "Guided NZ Tours & Transfers",
        Subject: "Vehicle Rental Agreement & Inspection Report",
      },
    });

    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const pageWidth = doc.page.width - 100; // 50 margin each side

    // ─── Helper: render a single photo thumbnail ─────────────────
    function renderPhoto(buf: Buffer, x: number, y: number, w: number, h: number) {
      try {
        doc.image(buf, x, y, { width: w, height: h, cover: [w, h] });
      } catch {
        doc.rect(x, y, w, h).fill("#f3f4f6");
        doc.fontSize(7).fillColor("#9ca3af").text("Photo", x, y + h / 2 - 4, { width: w, align: "center" });
      }
    }

    // ─── Helper: render a photo group row ────────────────────────
    function renderPhotoGroup(
      label: string,
      urls: string[] | undefined,
      startY: number
    ): number {
      let y = startY;
      if (!urls || urls.length === 0) return y;

      const validUrls = urls.filter((u) => u && photoBuffers.has(u));
      if (validUrls.length === 0) return y;

      if (y > 680) { doc.addPage(); y = 50; }

      doc.fontSize(9).fillColor("#6b7280").text(label, 60, y);
      y += 14;

      const photoW = 120;
      const photoH = 90;
      const gap = 10;
      const perRow = Math.floor(pageWidth / (photoW + gap));

      for (let i = 0; i < validUrls.length; i++) {
        const col = i % perRow;
        const row = Math.floor(i / perRow);
        const px = 60 + col * (photoW + gap);
        const py = y + row * (photoH + gap);

        if (py + photoH > 780) {
          doc.addPage();
          y = 50;
          // re-render from this index on new page
          return renderPhotoGroup(label + " (cont.)", validUrls.slice(i), y);
        }

        const buf = photoBuffers.get(validUrls[i])!;
        renderPhoto(buf, px, py, photoW, photoH);
      }

      const rows = Math.ceil(validUrls.length / perRow);
      y += rows * (photoH + gap) + 6;
      return y;
    }

    // ─── HEADER ─────────────────────────────────────────────────
    doc
      .rect(50, 50, pageWidth, 60)
      .fill("#0f2d5e");

    doc
      .fontSize(20)
      .fillColor("#ffffff")
      .text("GUIDED NZ TOURS & RENTALS", 60, 62, { width: pageWidth - 20, align: "center" });

    doc
      .fontSize(11)
      .fillColor("#a8c4e0")
      .text("Vehicle Rental Agreement & Inspection Report", 60, 86, { width: pageWidth - 20, align: "center" });

    doc.fillColor("#1a2e4a");
    let y = 130;

    // ─── FORM REFERENCE ─────────────────────────────────────────
    doc.fontSize(9).fillColor("#6b7280");
    doc.text(`Form #${data.inspectionId}`, 50, y);
    doc.text(`Date: ${formatTimestamp(data.inspectedAt)}`, 300, y);
    y += 20;

    // ─── OWNER / COMPANY INFORMATION ────────────────────────────
    doc
      .rect(50, y, pageWidth, 22)
      .fill("#1a4a8a");
    doc.fontSize(11).fillColor("#ffffff").text("OWNER / COMPANY INFORMATION", 60, y + 5);
    y += 30;

    const ownerRows: [string, string][] = [
      ["Company Name", "GuidedNZ Rentals Ltd"],
      ["TSL", "0342026"],
      ["Phone", "+64 27 705 0258"],
      ["Address", "3/259 Hawthorn Drive, Frankton, Queenstown 9300"],
      ["Email", "hello@guidednz.com"],
    ];

    for (const [label, value] of ownerRows) {
      doc.fontSize(9).fillColor("#6b7280").text(label, 60, y, { width: 140 });
      doc.fontSize(10).fillColor("#1a2e4a").text(value, 200, y, { width: 300 });
      y += 16;
    }
    y += 10;

    // ─── VEHICLE DETAILS ────────────────────────────────────────
    doc
      .rect(50, y, pageWidth, 22)
      .fill("#1a4a8a");
    doc.fontSize(11).fillColor("#ffffff").text("VEHICLE DETAILS", 60, y + 5);
    y += 30;

    doc.fillColor("#1a2e4a").fontSize(10);
    const vehicleRows = [
      ["Make / Model", `${data.vehicleMake} ${data.vehicleModel}`],
      ["Year", `${data.vehicleYear}`],
      ["Registration", data.vehicleRegistration],
      ["Body Style", data.vehicleBodyStyle],
      ["Fuel", data.vehicleFuel],
      ["Transmission", data.vehicleTransmission],
      ["Colour", data.vehicleColour || "N/A"],
      ["Odometer", `${data.odometerKm.toLocaleString()} km`],
    ];

    for (const [label, value] of vehicleRows) {
      doc.fontSize(9).fillColor("#6b7280").text(label, 60, y, { width: 140 });
      doc.fontSize(10).fillColor("#1a2e4a").text(value, 200, y, { width: 300 });
      y += 16;
    }
    y += 10;

    // ─── INSPECTION CHECKLIST ───────────────────────────────────
    doc
      .rect(50, y, pageWidth, 22)
      .fill("#1a4a8a");
    doc.fontSize(11).fillColor("#ffffff").text("PRE-HIRE INSPECTION CHECKLIST", 60, y + 5);
    y += 30;

    // Result badge
    const isPass = data.result === "pass";
    doc
      .roundedRect(60, y, 80, 20, 4)
      .fill(isPass ? "#059669" : "#dc2626");
    doc.fontSize(10).fillColor("#ffffff").text(isPass ? "PASSED" : "FAILED", 60, y + 4, { width: 80, align: "center" });
    y += 30;

    // Checklist items in 2 columns
    const checklistEntries = Object.entries(data.checklist);
    const midPoint = Math.ceil(checklistEntries.length / 2);
    const col1 = checklistEntries.slice(0, midPoint);
    const col2 = checklistEntries.slice(midPoint);

    const checklistStartY = y;
    doc.fontSize(9);

    for (const [key, status] of col1) {
      const label = CHECKLIST_LABELS[key] || key;
      doc.fillColor("#374151").text(label, 60, y, { width: 130 });
      const color = status === "working" ? "#059669" : status === "not_working" ? "#dc2626" : "#6b7280";
      doc.fillColor(color).text(statusSymbol(status), 195, y, { width: 100 });
      y += 14;
    }

    let y2 = checklistStartY;
    for (const [key, status] of col2) {
      const label = CHECKLIST_LABELS[key] || key;
      doc.fillColor("#374151").text(label, 310, y2, { width: 130 });
      const color = status === "working" ? "#059669" : status === "not_working" ? "#dc2626" : "#6b7280";
      doc.fillColor(color).text(statusSymbol(status), 445, y2, { width: 100 });
      y2 += 14;
    }

    y = Math.max(y, y2) + 10;

    if (data.notes) {
      doc.fontSize(9).fillColor("#6b7280").text("Notes:", 60, y);
      y += 12;
      doc.fontSize(9).fillColor("#374151").text(data.notes, 60, y, { width: pageWidth - 20 });
      y += doc.heightOfString(data.notes, { width: pageWidth - 20 }) + 10;
    }

    // ─── PRE-HIRE DAMAGE PHOTOS ──────────────────────────────────
    const hasDamagePhotos = data.damagePhotos && (
      (data.damagePhotos.rightSide?.length ?? 0) > 0 ||
      (data.damagePhotos.leftSide?.length ?? 0) > 0 ||
      (data.damagePhotos.backFront?.length ?? 0) > 0 ||
      (data.damagePhotos.interior?.length ?? 0) > 0
    );

    if (hasDamagePhotos && data.damagePhotos) {
      if (y > 650) { doc.addPage(); y = 50; }

      doc
        .rect(50, y, pageWidth, 22)
        .fill("#1a4a8a");
      doc.fontSize(11).fillColor("#ffffff").text("PRE-HIRE VEHICLE PHOTOS", 60, y + 5);
      y += 30;

      y = renderPhotoGroup("Right Side", data.damagePhotos.rightSide, y);
      y = renderPhotoGroup("Left Side", data.damagePhotos.leftSide, y);
      y = renderPhotoGroup("Back & Front", data.damagePhotos.backFront, y);
      y = renderPhotoGroup("Interior", data.damagePhotos.interior, y);
      y += 6;
    }

    // ─── Check if we need a new page ────────────────────────────
    if (y > 650) {
      doc.addPage();
      y = 50;
    }

    // ─── RENTER INFORMATION ─────────────────────────────────────
    doc
      .rect(50, y, pageWidth, 22)
      .fill("#1a4a8a");
    doc.fontSize(11).fillColor("#ffffff").text("RENTER INFORMATION", 60, y + 5);
    y += 30;

    const renterRows = [
      ["Full Name", data.renterName],
      ["Phone", data.renterPhone || "N/A"],
      ["Email", data.renterEmail || "N/A"],
      ["Address", data.renterAddress || "N/A"],
      ["Licence No.", data.licenceNumber || "N/A"],
      ["Licence Issued In", data.licenceIssuedIn || "N/A"],
      ["Licence Expiry", data.licenceExpiry || "N/A"],
    ];

    for (const [label, value] of renterRows) {
      doc.fontSize(9).fillColor("#6b7280").text(label, 60, y, { width: 140 });
      doc.fontSize(10).fillColor("#1a2e4a").text(value, 200, y, { width: 300 });
      y += 16;
    }

    // ─── LICENCE PHOTOS ─────────────────────────────────────────
    const hasLicencePhotos = (data.licencePhotoFront && photoBuffers.has(data.licencePhotoFront)) ||
                             (data.licencePhotoBack && photoBuffers.has(data.licencePhotoBack));

    if (hasLicencePhotos) {
      y += 8;
      doc.fontSize(9).fillColor("#6b7280").text("Driver's Licence Photos:", 60, y);
      y += 14;

      const licW = 180;
      const licH = 110;
      const licGap = 16;

      if (data.licencePhotoFront && photoBuffers.has(data.licencePhotoFront)) {
        if (y + licH > 780) { doc.addPage(); y = 50; }
        renderPhoto(photoBuffers.get(data.licencePhotoFront)!, 60, y, licW, licH);
        doc.fontSize(7).fillColor("#6b7280").text("Front", 60, y + licH + 2, { width: licW, align: "center" });
      }

      if (data.licencePhotoBack && photoBuffers.has(data.licencePhotoBack)) {
        if (y + licH > 780) { doc.addPage(); y = 50; }
        renderPhoto(photoBuffers.get(data.licencePhotoBack)!, 60 + licW + licGap, y, licW, licH);
        doc.fontSize(7).fillColor("#6b7280").text("Back", 60 + licW + licGap, y + licH + 2, { width: licW, align: "center" });
      }

      y += licH + 18;
    }

    // Additional drivers
    if (data.additionalDrivers) {
      try {
        const drivers = JSON.parse(data.additionalDrivers);
        if (Array.isArray(drivers) && drivers.length > 0) {
          y += 8;
          doc.fontSize(10).fillColor("#0f2d5e").text("Additional Drivers:", 60, y);
          y += 16;
          for (let i = 0; i < drivers.length; i++) {
            const d = drivers[i];
            if (y > 650) { doc.addPage(); y = 50; }
            doc.fontSize(9).fillColor("#374151").text(
              `Driver ${i + 1}: ${d.name || "N/A"} | Phone: ${d.phone || "N/A"} | Licence: ${d.licenceNumber || "N/A"} | Issued: ${d.issuedIn || "N/A"} | Expiry: ${d.expiry || "N/A"}`,
              70, y, { width: pageWidth - 40 }
            );
            y += 14;

            // Additional driver licence photos
            const hasFront = d.licencePhotoFront && photoBuffers.has(d.licencePhotoFront);
            const hasBack = d.licencePhotoBack && photoBuffers.has(d.licencePhotoBack);
            if (hasFront || hasBack) {
              if (y + 110 > 780) { doc.addPage(); y = 50; }
              const dLicW = 150;
              const dLicH = 90;
              if (hasFront) {
                renderPhoto(photoBuffers.get(d.licencePhotoFront)!, 70, y, dLicW, dLicH);
                doc.fontSize(7).fillColor("#6b7280").text("Licence Front", 70, y + dLicH + 2, { width: dLicW, align: "center" });
              }
              if (hasBack) {
                renderPhoto(photoBuffers.get(d.licencePhotoBack)!, 70 + dLicW + 12, y, dLicW, dLicH);
                doc.fontSize(7).fillColor("#6b7280").text("Licence Back", 70 + dLicW + 12, y + dLicH + 2, { width: dLicW, align: "center" });
              }
              y += dLicH + 16;
            }
          }
        }
      } catch { /* ignore parse errors */ }
    }
    y += 10;

    // ─── RENTAL PERIOD & CHARGES ────────────────────────────────
    if (y > 650) { doc.addPage(); y = 50; }

    doc
      .rect(50, y, pageWidth, 22)
      .fill("#1a4a8a");
    doc.fontSize(11).fillColor("#ffffff").text("RENTAL PERIOD & CHARGES", 60, y + 5);
    y += 30;

    const chargeRows = [
      ["Start Date/Time", formatDate(data.startDateTime)],
      ["End Date/Time", formatDate(data.endDateTime)],
      ["Daily Rate", formatCents(data.dailyRateCents)],
      ["Total Rental", formatCents(data.totalCents)],
      ["Bond", formatCents(data.bondCents)],
      ["Additional Charges", formatCents(data.additionalChargesCents)],
      ["Road Condition", data.roadCondition === "4wd" ? "4 Wheel Drive" : "2 Wheel Drive"],
    ];

    for (const [label, value] of chargeRows) {
      doc.fontSize(9).fillColor("#6b7280").text(label, 60, y, { width: 140 });
      doc.fontSize(10).fillColor("#1a2e4a").text(value, 200, y, { width: 300 });
      y += 16;
    }
    y += 10;

    // ─── INSURANCE ──────────────────────────────────────────────
    const ins = INSURANCE_LABELS[data.insuranceOption] || INSURANCE_LABELS.basic;
    doc
      .roundedRect(60, y, pageWidth - 20, 40, 4)
      .fill("#e8f8f5");
    doc.fontSize(10).fillColor("#065f46").text(`Insurance: ${ins.name} — ${ins.excess}`, 70, y + 6, { width: pageWidth - 40 });
    doc.fontSize(8).fillColor("#374151").text(ins.desc, 70, y + 22, { width: pageWidth - 40 });
    y += 50;

    // ─── TERMS & CONDITIONS (full) ───────────────────────────────
    if (y > 650) { doc.addPage(); y = 50; }

    doc
      .rect(50, y, pageWidth, 22)
      .fill("#1a4a8a");
    doc.fontSize(11).fillColor("#ffffff").text("TERMS & CONDITIONS", 60, y + 5);
    y += 30;

    // Helper: render a T&C section heading + body text
    function tcSection(heading: string, body: string) {
      if (y > 700) { doc.addPage(); y = 50; }
      doc.fontSize(9).fillColor("#0f2d5e").font("Helvetica-Bold").text(heading, 60, y, { width: pageWidth - 20 });
      y += doc.heightOfString(heading, { width: pageWidth - 20 }) + 2;
      doc.fontSize(8).fillColor("#374151").font("Helvetica").text(body, 60, y, { width: pageWidth - 20 });
      y += doc.heightOfString(body, { width: pageWidth - 20 }) + 8;
    }

    // Helper: render a T&C sub-section (indented)
    function tcSubSection(heading: string, body: string) {
      if (y > 700) { doc.addPage(); y = 50; }
      doc.fontSize(8).fillColor("#1a4a8a").font("Helvetica-Bold").text(heading, 70, y, { width: pageWidth - 40 });
      y += doc.heightOfString(heading, { width: pageWidth - 40 }) + 2;
      doc.fontSize(8).fillColor("#374151").font("Helvetica").text(body, 70, y, { width: pageWidth - 40 });
      y += doc.heightOfString(body, { width: pageWidth - 40 }) + 6;
    }

    // 1. Payment & Bond
    tcSection(
      "1. PAYMENT & BOND",
      "Payment is due in full before or at the commencement of hire. We require $400 bond or credit card details to be added to your file. Any refund will be refunded within 14 days of return, provided no damage, loss, or breach of agreement occurs."
    );

    // 2. Renter's Obligations
    tcSection(
      "2. RENTER'S OBLIGATIONS",
      "The Renter agrees to: Drive only the listed vehicle, use only on proper roads, return with same fuel level, report accidents, and pay fines/tolls."
    );

    // 3. Road Conditions
    {
      if (y > 700) { doc.addPage(); y = 50; }
      doc.fontSize(9).fillColor("#0f2d5e").font("Helvetica-Bold").text("3. ROAD CONDITIONS", 60, y, { width: pageWidth - 20 });
      y += doc.heightOfString("3. ROAD CONDITIONS", { width: pageWidth - 20 }) + 4;
      doc.fontSize(8).fillColor("#374151").font("Helvetica").text("This vehicle fits the following road conditions:", 60, y, { width: pageWidth - 20 });
      y += 14;

      const is4wd = data.roadCondition === "4wd";
      const options = [
        { label: "2 Wheel Drive", desc: "not fit for mountain roads and gravel roads", selected: !is4wd },
        { label: "4 Wheel Drive", desc: "fit for mountain and gravel roads, Not for 4x4 river crossings etc.", selected: is4wd },
      ];
      for (const opt of options) {
        if (y > 720) { doc.addPage(); y = 50; }
        const boxColor = opt.selected ? "#0f2d5e" : "#e5e7eb";
        const textColor = opt.selected ? "#ffffff" : "#9ca3af";
        doc.roundedRect(70, y, pageWidth - 40, 18, 3).fill(boxColor);
        doc.fontSize(8).fillColor(textColor).font(opt.selected ? "Helvetica-Bold" : "Helvetica")
          .text(`${opt.selected ? "✓ " : "  "}${opt.label} — ${opt.desc}`, 76, y + 4, { width: pageWidth - 52 });
        y += 22;
      }
      y += 6;
    }

    // 4. Prohibited Uses
    tcSection(
      "4. PROHIBITED USES",
      "The Renter must not: use for illegal purposes, racing, or off-road; carry passengers for hire; drive under influence; exceed speed limits; overload vehicle."
    );

    // 5. Loss of Personal Belongings
    tcSection(
      "5. LOSS OF PERSONAL BELONGINGS",
      "Guests are responsible for the care, security, and protection of their own personal belongings at all times during tours, transfers, or vehicle rentals.\n\nGuided NZ staff will not accept responsibility for items left unattended in vehicles, accommodation, or activity locations."
    );

    // 6. Insurance (general)
    tcSection(
      "6. INSURANCE",
      "The vehicle is fully insured subject to an excess of $3000. Renter liable for the excess. Insurance excludes reckless driving, unauthorised drivers, and damage to tyres/windscreens unless from accident."
    );

    // 6a. Insurance option selected — full description
    {
      if (y > 700) { doc.addPage(); y = 50; }
      const insOption = data.insuranceOption;
      doc.fontSize(9).fillColor("#0f2d5e").font("Helvetica-Bold").text("SELECTED INSURANCE OPTION", 60, y, { width: pageWidth - 20 });
      y += 14;

      const insOptions = [
        {
          key: "basic",
          label: "Basic Insurance @ $0.00 Per Day — $3000 Excess",
          desc: "It provides you with Standard Motor Vehicle insurance, with a $3000 excess payable. If you have an accident or the vehicle is damaged, you will be charged an excess up to $4800.",
        },
        {
          key: "peace_of_mind",
          label: "Peace Of Mind Insurance @ $32 Per Day — $250 Excess",
          desc: "(Collision Damage Waiver, Theft Waiver, Third Party Liability — $250 NZD Excess) It provides you with low excess Vehicle insurance, if you have an accident or the vehicle is damaged, you have only $250 excess liability. We strongly recommend customers take our low excess insurance option.",
        },
        {
          key: "reduce_risk",
          label: "Reduce Risk Insurance @ $25.00 Per Day — $750 Excess",
          desc: "(Collision Damage Waiver, Theft, Third Party Liability — 750 NZD Excess) It provides you with reduced risk Motor Vehicle insurance, with a $750 excess payable. If you have an accident or the vehicle is damaged, you may be charged an excess up to $750.",
        },
      ];

      for (const opt of insOptions) {
        if (y > 700) { doc.addPage(); y = 50; }
        const selected = opt.key === insOption;
        const bgColor = selected ? "#e8f8f5" : "#f9fafb";
        const borderColor = selected ? "#059669" : "#e5e7eb";
        const labelColor = selected ? "#065f46" : "#9ca3af";
        const descColor = selected ? "#374151" : "#9ca3af";
        const boxH = 14 + doc.heightOfString(opt.desc, { width: pageWidth - 60 }) + 8;
        doc.roundedRect(70, y, pageWidth - 40, boxH, 3).fill(bgColor).strokeColor(borderColor).lineWidth(selected ? 1.5 : 0.5).stroke();
        doc.fontSize(8).fillColor(labelColor).font("Helvetica-Bold").text(`${selected ? "✓ " : "  "}${opt.label}`, 76, y + 4, { width: pageWidth - 52 });
        doc.fontSize(7.5).fillColor(descColor).font("Helvetica").text(opt.desc, 76, y + 16, { width: pageWidth - 52 });
        y += boxH + 4;
      }
      y += 6;
    }

    // 7. Fines and Toll Road Fees Policy
    {
      if (y > 700) { doc.addPage(); y = 50; }
      doc.fontSize(9).fillColor("#0f2d5e").font("Helvetica-Bold").text("7. FINES AND TOLL ROAD FEES POLICY", 60, y, { width: pageWidth - 20 });
      y += doc.heightOfString("7. FINES AND TOLL ROAD FEES POLICY", { width: pageWidth - 20 }) + 6;

      tcSubSection(
        "7.1 Driver Responsibility",
        "The renter is fully responsible for all fines, penalties, and toll charges incurred during the rental period. This includes, but is not limited to: speeding fines, parking infringements, red-light camera violations, and unpaid toll road charges."
      );
      tcSubSection(
        "7.2 Notification and Payment",
        "If Guided NZ (the rental company) receives notification of a fine or toll charge relating to the renter's use of the vehicle, the renter authorizes Guided NZ to: Provide the renter's details to the relevant authority, and/or Pay the fine or toll on the renter's behalf and recover the amount from the renter."
      );
      tcSubSection(
        "7.3 Administration Fee",
        "An administration fee of NZD $25 per fine/toll notice will apply to cover processing costs. This fee will be charged to the renter's credit card on file in addition to the original fine/toll amount."
      );
      tcSubSection(
        "7.4 Toll Roads",
        "If the renter uses a toll road, they are responsible for paying the toll directly. If unpaid tolls are charged to Guided NZ, the renter authorizes Guided NZ to recover the toll amount plus the administration fee."
      );
      tcSubSection(
        "7.5 Outstanding Charges",
        "Any unpaid fines or toll charges that arise after the rental period may still be charged to the renter's nominated payment method. By signing the rental agreement, the renter accepts liability for such charges."
      );
    }

    // 8. Condition & Return
    tcSection(
      "8. CONDITION & RETURN",
      "Vehicle must be returned in same condition. Cleaning fees may apply. Late returns incur $30 per hour or normal daily fee will apply per day."
    );

    // 9. Termination
    tcSection(
      "9. TERMINATION",
      "Owner may terminate and repossess if renter breaches agreement or vehicle used unlawfully."
    );

    // 10. Governing Law
    tcSection(
      "10. GOVERNING LAW",
      "This Agreement is governed by the laws of New Zealand."
    );

    y += 4;

    // ─── SIGNATURES ─────────────────────────────────────────────
    if (y > 620) { doc.addPage(); y = 50; }

    doc
      .rect(50, y, pageWidth, 22)
      .fill("#1a4a8a");
    doc.fontSize(11).fillColor("#ffffff").text("SIGNATURES", 60, y + 5);
    y += 30;

    // Owner signature
    doc.fontSize(9).fillColor("#6b7280").text("Owner / Company Representative:", 60, y);
    y += 14;
    doc.fontSize(10).fillColor("#1a2e4a").text(`Name: ${data.ownerSignatureName || "N/A"}`, 70, y);
    doc.text(`Date: ${data.ownerSignatureDate || "N/A"}`, 300, y);
    y += 16;

    if (data.ownerSignature && data.ownerSignature.startsWith("data:image")) {
      try {
        const base64Data = data.ownerSignature.split(",")[1];
        const imgBuffer = Buffer.from(base64Data, "base64");
        doc.image(imgBuffer, 70, y, { width: 180, height: 60 });
        y += 65;
      } catch {
        doc.fontSize(8).fillColor("#9ca3af").text("[Signature on file]", 70, y);
        y += 14;
      }
    } else {
      doc.fontSize(8).fillColor("#9ca3af").text("[No signature]", 70, y);
      y += 14;
    }

    y += 10;

    // Renter signature
    doc.fontSize(9).fillColor("#6b7280").text("Renter:", 60, y);
    y += 14;
    doc.fontSize(10).fillColor("#1a2e4a").text(`Name: ${data.renterSignatureName || "N/A"}`, 70, y);
    doc.text(`Date: ${data.renterSignatureDate || "N/A"}`, 300, y);
    y += 16;

    if (data.renterSignature && data.renterSignature.startsWith("data:image")) {
      try {
        const base64Data = data.renterSignature.split(",")[1];
        const imgBuffer = Buffer.from(base64Data, "base64");
        doc.image(imgBuffer, 70, y, { width: 180, height: 60 });
        y += 65;
      } catch {
        doc.fontSize(8).fillColor("#9ca3af").text("[Signature on file]", 70, y);
        y += 14;
      }
    } else {
      doc.fontSize(8).fillColor("#9ca3af").text("[No signature]", 70, y);
      y += 14;
    }

    // ─── FOOTER ─────────────────────────────────────────────────
    y += 20;
    doc
      .moveTo(50, y)
      .lineTo(50 + pageWidth, y)
      .strokeColor("#e5e7eb")
      .stroke();
    y += 10;

    doc
      .fontSize(8)
      .fillColor("#6b7280")
      .text("Guided NZ Tours & Transfers · 3/259 Hawthorn Drive, Frankton, Queenstown 9300", 50, y, { width: pageWidth, align: "center" });
    y += 12;
    doc.text("hello@guidednz.com · +64 27 705 0258 · www.guidednz.com", 50, y, { width: pageWidth, align: "center" });

    doc.end();
  });
}
