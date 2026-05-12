/**
 * Tests for email attachment handling — specifically verifying that PDF attachments
 * are properly formatted for the Resend API (base64 string + contentType).
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

// We test the attachment formatting logic by mocking the Resend SDK
// and verifying what gets passed to resend.emails.send()

describe("Email PDF Attachment", () => {
  // Mock the Resend SDK
  const mockSend = vi.fn().mockResolvedValue({ data: { id: "test-id" }, error: null });

  beforeEach(() => {
    vi.resetModules();
    mockSend.mockClear();
    mockSend.mockResolvedValue({ data: { id: "test-id" }, error: null });
  });

  it("converts Buffer content to base64 string for Resend API", async () => {
    // Mock the resend module
    vi.doMock("resend", () => ({
      Resend: vi.fn().mockImplementation(() => ({
        emails: { send: mockSend },
      })),
    }));

    // Import after mocking
    const { sendEmail } = await import("./_core/email");

    // Create a test PDF buffer (starts with %PDF header like real PDFs)
    const pdfContent = Buffer.from("%PDF-1.3\ntest content\n%%EOF");

    const result = await sendEmail({
      to: "test@example.com",
      subject: "Test PDF",
      html: "<p>Test</p>",
      attachments: [{
        filename: "test.pdf",
        content: pdfContent,
        contentType: "application/pdf",
      }],
    });

    // Verify send was called
    expect(mockSend).toHaveBeenCalledOnce();

    // Get the actual call arguments
    const callArgs = mockSend.mock.calls[0][0];

    // Verify attachment structure
    expect(callArgs.attachments).toBeDefined();
    expect(callArgs.attachments).toHaveLength(1);

    const attachment = callArgs.attachments[0];

    // Content MUST be a base64 string, NOT a Buffer object
    expect(typeof attachment.content).toBe("string");
    expect(attachment.content).toBe(pdfContent.toString("base64"));

    // Verify the base64 decodes back to the original content
    const decoded = Buffer.from(attachment.content, "base64");
    expect(decoded.toString()).toBe(pdfContent.toString());

    // Filename must be set
    expect(attachment.filename).toBe("test.pdf");

    // contentType must be passed through (SDK maps it to content_type)
    expect(attachment.contentType).toBe("application/pdf");
  });

  it("handles string content (already base64) without double-encoding", async () => {
    vi.doMock("resend", () => ({
      Resend: vi.fn().mockImplementation(() => ({
        emails: { send: mockSend },
      })),
    }));

    const { sendEmail } = await import("./_core/email");

    // Simulate already-base64 content (e.g. HTML attachment)
    const htmlContent = "<h1>Hello</h1>";
    const base64Html = Buffer.from(htmlContent).toString("base64");

    await sendEmail({
      to: "test@example.com",
      subject: "Test HTML attachment",
      html: "<p>Test</p>",
      attachments: [{
        filename: "report.html",
        content: base64Html, // Already a base64 string
      }],
    });

    expect(mockSend).toHaveBeenCalledOnce();
    const attachment = mockSend.mock.calls[0][0].attachments[0];

    // String content should be passed through as-is (no double encoding)
    expect(typeof attachment.content).toBe("string");
    expect(attachment.content).toBe(base64Html);

    // Verify it decodes to the original HTML
    const decoded = Buffer.from(attachment.content, "base64").toString();
    expect(decoded).toBe(htmlContent);
  });

  it("does not produce JSON Buffer object in attachment content", async () => {
    vi.doMock("resend", () => ({
      Resend: vi.fn().mockImplementation(() => ({
        emails: { send: mockSend },
      })),
    }));

    const { sendEmail } = await import("./_core/email");

    const pdfBuffer = Buffer.from("%PDF-1.3\ntest");

    await sendEmail({
      to: "test@example.com",
      subject: "Test",
      html: "<p>Test</p>",
      attachments: [{
        filename: "doc.pdf",
        content: pdfBuffer,
        contentType: "application/pdf",
      }],
    });

    const attachment = mockSend.mock.calls[0][0].attachments[0];

    // The content must NOT be a Buffer (which would serialize as {"type":"Buffer","data":[...]})
    expect(Buffer.isBuffer(attachment.content)).toBe(false);

    // The content must NOT be an object
    expect(typeof attachment.content).not.toBe("object");

    // When JSON.stringified, must not contain Buffer serialization
    const json = JSON.stringify(attachment);
    expect(json).not.toContain('"type":"Buffer"');
    expect(json).not.toContain('"data":[');
  });
});

describe("Rental Agreement PDF Generation", () => {
  it("generates a valid PDF buffer with damage and licence photo fields", async () => {
    const { generateRentalAgreementPdf } = await import("./rentalPdf");

    // Test with photo fields populated (URLs won't resolve in test env, but should not throw)
    const pdfBuffer = await generateRentalAgreementPdf({
      vehicleMake: "Toyota",
      vehicleModel: "RAV4",
      vehicleYear: 2024,
      vehicleRegistration: "ABC123",
      vehicleBodyStyle: "SUV",
      vehicleFuel: "Petrol",
      vehicleTransmission: "Automatic",
      vehicleColour: "White",
      inspectionId: 2,
      inspectorName: "Test Inspector",
      inspectedAt: Date.now(),
      odometerKm: 50000,
      result: "pass",
      checklist: { brakes: "working", steering: "working" },
      notes: null,
      rentalId: 200,
      renterName: "Jane Smith",
      renterPhone: "+64 21 999 8888",
      renterAddress: "456 Test Ave, Queenstown",
      renterEmail: "jane@example.com",
      licenceNumber: "DL99999",
      licenceIssuedIn: "New Zealand",
      licenceExpiry: "2030-06-01",
      additionalDrivers: null,
      startDateTime: "2026-04-15T09:00:00",
      endDateTime: "2026-04-20T09:00:00",
      dailyRateCents: 15000,
      totalCents: 75000,
      bondCents: 40000,
      additionalChargesCents: 0,
      roadCondition: "2wd",
      insuranceOption: "basic",
      ownerSignatureName: null,
      ownerSignatureDate: null,
      ownerSignature: null,
      renterSignatureName: null,
      renterSignatureDate: null,
      renterSignature: null,
      // Photo fields — URLs won't resolve but should not throw
      damagePhotos: {
        rightSide: ["https://example.com/right.jpg"],
        leftSide: ["https://example.com/left.jpg"],
        backFront: [],
        interior: [],
      },
      licencePhotoFront: "https://example.com/licence-front.jpg",
      licencePhotoBack: "https://example.com/licence-back.jpg",
    });

    expect(Buffer.isBuffer(pdfBuffer)).toBe(true);
    expect(pdfBuffer.slice(0, 5).toString()).toBe("%PDF-");
    expect(pdfBuffer.length).toBeGreaterThan(1000);
  });

  it("generates a valid PDF buffer with no photos (backwards compatibility)", async () => {
    const { generateRentalAgreementPdf } = await import("./rentalPdf");

    const pdfBuffer = await generateRentalAgreementPdf({
      vehicleMake: "Toyota",
      vehicleModel: "RAV4",
      vehicleYear: 2024,
      vehicleRegistration: "ABC123",
      vehicleBodyStyle: "SUV",
      vehicleFuel: "Petrol",
      vehicleTransmission: "Automatic",
      vehicleColour: "White",
      inspectionId: 3,
      inspectorName: "Test Inspector",
      inspectedAt: Date.now(),
      odometerKm: 50000,
      result: "fail",
      checklist: { brakes: "not_working", steering: "working" },
      notes: "Brakes need attention",
      rentalId: 300,
      renterName: "Bob Jones",
      renterPhone: null,
      renterAddress: null,
      renterEmail: null,
      licenceNumber: null,
      licenceIssuedIn: null,
      licenceExpiry: null,
      additionalDrivers: null,
      startDateTime: "2026-05-01T08:00:00",
      endDateTime: "2026-05-03T08:00:00",
      dailyRateCents: 12000,
      totalCents: 24000,
      bondCents: 40000,
      additionalChargesCents: 5000,
      roadCondition: "4wd",
      insuranceOption: "reduce_risk",
      ownerSignatureName: null,
      ownerSignatureDate: null,
      ownerSignature: null,
      renterSignatureName: null,
      renterSignatureDate: null,
      renterSignature: null,
      damagePhotos: null,
      licencePhotoFront: null,
      licencePhotoBack: null,
    });

    expect(Buffer.isBuffer(pdfBuffer)).toBe(true);
    expect(pdfBuffer.slice(0, 5).toString()).toBe("%PDF-");
    expect(pdfBuffer.length).toBeGreaterThan(1000);
  });

  it("generates a valid PDF buffer with correct header", async () => {
    const { generateRentalAgreementPdf } = await import("./rentalPdf");

    const pdfBuffer = await generateRentalAgreementPdf({
      vehicleMake: "Toyota",
      vehicleModel: "RAV4",
      vehicleYear: 2024,
      vehicleRegistration: "ABC123",
      vehicleBodyStyle: "SUV",
      vehicleFuel: "Petrol",
      vehicleTransmission: "Automatic",
      vehicleColour: "White",
      inspectionId: 1,
      inspectorName: "Test Inspector",
      inspectedAt: Date.now(),
      odometerKm: 50000,
      result: "pass",
      checklist: {
        brakes: "working",
        steering: "working",
        engine: "working",
        body: "working",
        headlights: "working",
      },
      notes: "Test inspection",
      rentalId: 100,
      renterName: "John Doe",
      renterPhone: "+64 21 123 4567",
      renterAddress: "123 Test St, Queenstown",
      renterEmail: "john@example.com",
      licenceNumber: "DL12345",
      licenceIssuedIn: "New Zealand",
      licenceExpiry: "2028-01-01",
      additionalDrivers: null,
      startDateTime: "2026-04-15T09:00:00",
      endDateTime: "2026-04-20T09:00:00",
      dailyRateCents: 15000,
      totalCents: 75000,
      bondCents: 40000,
      additionalChargesCents: 0,
      roadCondition: "2wd",
      insuranceOption: "peace_of_mind",
      ownerSignatureName: "Owner Name",
      ownerSignatureDate: "2026-04-12",
      ownerSignature: null,
      renterSignatureName: "John Doe",
      renterSignatureDate: "2026-04-12",
      renterSignature: null,
    });

    // Must be a Buffer
    expect(Buffer.isBuffer(pdfBuffer)).toBe(true);

    // Must start with %PDF header
    const header = pdfBuffer.slice(0, 5).toString();
    expect(header).toBe("%PDF-");

    // Must have reasonable size (at least 1KB for a real PDF)
    expect(pdfBuffer.length).toBeGreaterThan(1000);

    // Base64 encoding must produce a valid string
    const base64 = pdfBuffer.toString("base64");
    expect(typeof base64).toBe("string");
    expect(base64.length).toBeGreaterThan(0);

    // Decoding the base64 must give back the same buffer
    const decoded = Buffer.from(base64, "base64");
    expect(decoded.equals(pdfBuffer)).toBe(true);
  });
});
