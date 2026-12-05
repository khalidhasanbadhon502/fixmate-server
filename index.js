import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import Stripe from "stripe";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

if (!process.env.STRIPE_SECRET_KEY) {
  console.warn("Warning: STRIPE_SECRET_KEY is not set in .env");
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "");

const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:3000",
  "http://localhost:5173",
].filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

// Stripe Webhook (Raw Body Middleware)
app.post(
  "/api/payments/webhook",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    const signature = req.headers["stripe-signature"];

    if (!signature) {
      return res.status(400).send("Webhook Error: Missing stripe-signature header");
    }

    let event;
    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET
      );
    } catch (err) {
      console.error("Webhook signature verification failed:", err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    try {
      if (event.type === "checkout.session.completed") {
        const session = event.data.object;
        const bookingId = session.metadata?.bookingId;

        if (bookingId && mongoose.connection.readyState === 1) {
          const bookingsCollection = mongoose.connection.collection("bookings");
          const filter = mongoose.Types.ObjectId.isValid(bookingId)
            ? { _id: new mongoose.Types.ObjectId(bookingId) }
            : { _id: bookingId };

          await bookingsCollection.updateOne(filter, {
            $set: {
              paymentStatus: "paid",
              status: "confirmed",
              paidAt: new Date(),
              stripeSessionId: session.id,
              stripePaymentIntentId: session.payment_intent || null,
              amountPaid: (session.amount_total || 0) / 100,
            },
          });
        }
      }
      return res.status(200).json({ received: true });
    } catch (error) {
      console.error("Error handling Stripe webhook event:", error);
      return res.status(500).json({ message: "Internal webhook handler error" });
    }
  }
);

// Regular JSON Middleware
app.use(express.json());

// Basic Route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    service: "fixmate-server",
    dbConnected: mongoose.connection.readyState === 1,
  });
});

// Start Server
async function startServer() {
  try {
    if (process.env.MONGODB_URI) {
      await mongoose.connect(process.env.MONGODB_URI);
      console.log("Connected to MongoDB successfully");
    }
    app.listen(PORT, () => {
      console.log(`fixmate-server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

startServer();