import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);

  // Stripe webhook MUST be registered BEFORE express.json() for signature verification
  app.post("/api/stripe/webhook", express.raw({ type: "application/json" }), async (req, res) => {
    try {
      const { verifyWebhookSignature } = await import("../stripe");

      const sig = req.headers["stripe-signature"] as string;
      let event;
      try {
        event = verifyWebhookSignature(req.body, sig);
      } catch (err: any) {
        console.error("[Webhook] Signature verification failed:", err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
      }

      // Handle test events
      if (event.id.startsWith("evt_test_")) {
        console.log("[Webhook] Test event detected, returning verification response");
        return res.json({ verified: true });
      }

      console.log(`[Webhook] Received event: ${event.type} (${event.id})`);

      if (event.type === "checkout.session.completed") {
        const session = event.data.object as any;
        const { handleCheckoutSessionCompleted } = await import("./webhook-handler");
        await handleCheckoutSessionCompleted(session);
      }

      res.json({ received: true });
    } catch (error) {
      console.error("[Webhook] Error processing:", error);
      res.status(500).json({ error: "Webhook processing failed" });
    }
  });

  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // ── Test email endpoint ─────────────────────────────────────────────────────
  // GET /api/test-email?to=hello@guidednz.com
  app.get("/api/test-email", async (req, res) => {
    try {
      const { sendBookingConfirmationEmails } = await import("./email");
      const to = (req.query.to as string) || "hello@guidednz.com";
      await sendBookingConfirmationEmails({
        referenceCode: "TEST-001",
        customerName: "Test Customer",
        customerEmail: to,
        productName: "Milford Sound Full Day Private Tour",
        bookingDate: new Date(Date.now() + 86400000).toISOString().split("T")[0],
        pickupTime: "8:00 AM",
        pickupLocation: "3/259 Hawthorn Drive, Frankton, Queenstown 9300",
        numberOfPassengers: 2,
        vehicleTier: "Premium SUV",
        amountPaid: 294,
        totalPrice: 490,
        paymentType: "deposit",
        stripePaymentIntentId: "pi_test_example",
      });
      res.json({ success: true, message: `Test emails sent to ${to}` });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // ── Reminder cron endpoint ──────────────────────────────────────────────────