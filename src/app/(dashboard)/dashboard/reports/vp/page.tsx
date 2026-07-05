import { SectionPlaceholder } from "@/components/layout/section-placeholder";

export default function VpReportPage() {
  return (
    <SectionPlaceholder
      title="Volume Points Report"
      ruleRef="Rules 22, 23, 25"
      description="Total VP generated over a date interval, breakable customer-wise and product-wise. Exportable to Excel/CSV and PDF."
    />
  );
}
