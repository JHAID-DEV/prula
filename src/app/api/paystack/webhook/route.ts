
import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { paystack } from "@/lib/paystack";
import { subscriptionCreate } from "@/lib/paystack/paystack-actions";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get("x-paystack-signature");

  if (!signature) {
    return NextResponse.json({ error: "No signature" }, { status: 400 });
  }

  const hash = crypto
    .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY!)
    .update(body)
    .digest("hex");

  if (hash !== signature) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const event = JSON.parse(body);

  switch (event.event) {
    case "charge.success":
      // Handle successful payment
      console.log("Payment successful:", event.data);
      break;
    
    case "subscription.create":
      await subscriptionCreate(event.data, event.data.customer.customer_code);
      break;
    
    case "subscription.disable":
      // Handle subscription cancellation
      await db.subscription.update({
        where: {
          subscritiptionId: event.data.subscription_code,
        },
        data: {
          active: false,
        },
      });
      break;

    default:
      console.log("Unhandled event:", event.event);
  }

  return NextResponse.json({ received: true });
}
