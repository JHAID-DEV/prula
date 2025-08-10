
import { db } from "@/lib/db";
import { paystack } from "@/lib/paystack";
import { logger } from "@/lib/utils";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const {
    subAccountId,
    amount,
    email,
    planCode,
  }: {
    subAccountId: string;
    amount: number;
    email: string;
    planCode?: string;
  } = await req.json();

  const origin = req.headers.get("origin");

  if (!subAccountId || !amount || !email) {
    return NextResponse.json(
      {
        error: "Required fields missing",
      },
      {
        status: 400,
      }
    );
  }

  const subAccountWithAgency = await db.subAccount.findUnique({
    where: {
      id: subAccountId,
    },
    include: {
      agency: true,
    },
  });

  if (!subAccountWithAgency) {
    return NextResponse.json(
      {
        error: "Sub account not found"
      },
      {
        status: 400,
      }
    );
  }

  try {
    const response = await paystack.transaction.initialize({
      email,
      amount: amount * 100, // Paystack expects amount in kobo
      callback_url: `${origin}/payment-successful`,
      metadata: {
        subAccountId,
        agencyId: subAccountWithAgency.agency.id,
      },
      ...(planCode && { plan: planCode }),
    });

    return NextResponse.json(
      {
        authorization_url: response.data.authorization_url,
        access_code: response.data.access_code,
        reference: response.data.reference,
      },
      {
        headers: {
          "Access-Control-Allow-Origin": origin || "*",
          "Access-Control-Allow-Methods": "GET,OPTIONS,PATCH,DELETE,POST,PUT",
          "Access-Control-Allow-Headers": "Content-Type, Authorization",
        },
      }
    );
  } catch (error: any) {
    logger(error);
    return NextResponse.json({
        message: error.message
    }, { status: 400 });
  }
}

export async function OPTIONS(request: Request) {
  const allowedOrigin = request.headers.get("origin");

  const response = new NextResponse(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Origin": allowedOrigin || "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers":
        "Content-Type, Authorization, X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Date, X-Api-Version",
      "Access-Control-Max-Age": "86400",
    },
  });

  return response;
}
