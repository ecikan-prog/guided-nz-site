  });
});

describe("Twilio WhatsApp configuration", () => {
  it("Twilio credentials are configured", () => {
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_WHATSAPP_FROM;
    expect(sid).toBeTruthy();
    expect(token).toBeTruthy();
    expect(from).toBeTruthy();
    expect(sid).toMatch(/^AC/);
    expect(from).toContain("whatsapp:");
  });

  it("WhatsApp helper is importable", async () => {
    const { isTwilioConfigured } = await import("./whatsapp");
    expect(typeof isTwilioConfigured).toBe("function");
    // Credentials are set so should return true
    expect(isTwilioConfigured()).toBe(true);
  });
});
