import Image from "next/image";
import React from "react";

interface PaymentFormPlaceholderProps {}

const PaymentFormPlaceholder: React.FC<PaymentFormPlaceholderProps> = ({}) => {
  const handleDragStart = (event: React.DragEvent) => {
    event.dataTransfer.setData("componentType", "paymentForm");
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      className="w-14 h-14 bg-muted rounded-lg flex items-center justify-center cursor-grab"
    >
      <Image
        src="/stripelogo.png"
        width={40}
        height={40}
        alt="Stripe Logo"
        className="object-cover"
      />
    </div>
  );
};

export default PaymentFormPlaceholder;
import Image from "next/image";
import React from "react";

interface PaymentFormPlaceholderProps {}

const PaymentFormPlaceholder: React.FC<PaymentFormPlaceholderProps> = ({}) => {
  const handleDragStart = (event: React.DragEvent) => {
    event.dataTransfer.setData("componentType", "paymentForm");
  };

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      className="w-14 h-14 bg-muted rounded-lg flex items-center justify-center cursor-grab"
    >
      <div className="w-10 h-10 bg-green-600 rounded flex items-center justify-center text-white font-bold text-xs">
        PAY
      </div>
    </div>
  );
};

export default PaymentFormPlaceholder;
