/** Data struk pembayaran yang aman dikirim dari server action ke client. */
export type ReceiptData = {
  id: number;
  customerName: string;
  customerIp: string | null;
  packageName: string | null;
  billingPeriod: string;
  baseAmount: number;
  taxAmount: number;
  taxPercent: string;
  discountAmount: number;
  amount: number;
  notes: string | null;
  paidAt: string;
  businessName: string;
  businessAddress: string;
  receiptFooter: string;
  receiptWidth: string;
};
