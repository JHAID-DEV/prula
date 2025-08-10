"use client";

import React from "react";
import { toast } from "sonner";
import { Plan } from "@prisma/client";
import { getPaystack } from "@/lib/paystack/paystack-client";

import { Button } from "../ui/button";

interface SubscriptionDetailsProps {
  selectedPriceId: string | Plan;
}

const SubscriptionDetails: React.FC<SubscriptionDetailsProps> = ({
  selectedPriceId,
}) => {
  const [priceError, setPriceError] = React.useState<string>("");
  const [isLoading, setIsLoading] = React.useState(false);

  const handlePayment = async () => {
    if (!selectedPriceId) {
      setPriceError("You need to select a plan to subscribe");
      return;
    }

    setPriceError("");
    setIsLoading(true);

    try {
      const PaystackPop = getPaystack();
      
      const paystack = PaystackPop.setup({
        key: process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY!,
        email: "user@example.com", // You should get this from user context
        amount: 10000, // Amount in kobo (100 Naira)
        currency: "NGN",
        ref: `ref_${Date.now()}`,
        callback: function(response: any) {
          toast.success("Payment successful!", {
            description: "Your payment has been successfully processed.",
          });
          // Handle successful payment
          window.location.href = `${process.env.NEXT_PUBLIC_URL}/agency`;
        },
        onClose: function() {
          toast.error("Payment cancelled", {
            description: "You cancelled the payment process.",
          });
        },
      });
      
      paystack.openIframe();
    } catch (error) {
      toast.error("Payment failed", {
        description: "We could not process your payment. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      {priceError && <small className="text-destructive">{priceError}</small>}
      <div className="border rounded-lg p-4 mb-4">
        <p className="text-sm text-muted-foreground">
          Click the button below to proceed with Paystack payment
        </p>
      </div>
      <Button 
        onClick={handlePayment} 
        disabled={isLoading} 
        className="mt-4 w-full"
      >
        {isLoading ? "Processing..." : "Pay with Paystack"}
      </Button>
    </div>
  );
};

export default SubscriptionDetails;
