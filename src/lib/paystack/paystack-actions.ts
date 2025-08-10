
"use server";

import { paystack as PaystackInstance } from "@/lib/paystack";
import { db } from "@/lib/db";
import { Plan, Prisma } from "@prisma/client";
import { logger } from "@/lib/utils";

export const subscriptionCreate = async (
  subscription: any,
  customerId: string,
) => {
  try {
    const agency = await db.agency.findFirst({
      where: {
        customerId,
      },
      include: {
        subAccounts: true,
      },
    });

    if (!agency) {
      throw new Error("Could not find an agency to upsert the subscription");
    }

    const data: Prisma.SubscriptionUncheckedCreateInput = {
      active: subscription.status === "active",
      agencyId: agency.id,
      customerId,
      currentPeriodEndDate: new Date(subscription.next_payment_date),
      priceId: subscription.plan_code,
      subscritiptionId: subscription.subscription_code,
      plan: subscription.plan_code as Plan,
    };

    const response = await db.subscription.upsert({
      where: {
        agencyId: agency.id,
      },
      create: data,
      update: data,
    });

    return response;
  } catch (error) {
    logger(error);
  }
};

export const getPlans = async () => {
  const plans = await PaystackInstance.plan.list();
  return plans;
};

export const getCustomer = async (customerId: string) => {
  const customer = await PaystackInstance.customer.fetch(customerId);
  return customer;
};

export const getTransactions = async (customerId: string | undefined) => {
  if (!customerId) return { data: [] };
  
  const transactions = await PaystackInstance.transaction.list({
    customer: customerId,
  });

  return transactions;
};
