import { SectionPlaceholder } from "@/components/layout/section-placeholder";

export default function PaymentsPage() {
  return (
    <SectionPlaceholder
      title="Payments"
      ruleRef="Rules 10, 11"
      description="Record payments with a required payment method. Settle one payment across multiple pending invoices; the system distributes the amount across the selected invoices."
    />
  );
}
