import { SectionPlaceholder } from "@/components/layout/section-placeholder";

export default function KhataPage() {
  return (
    <SectionPlaceholder
      title="Khata / Pending Balances"
      ruleRef="Rule 9"
      description="Outstanding balances per client. Unpaid remainder of any invoice automatically becomes pending udhaar and rolls up to the client profile."
    />
  );
}
