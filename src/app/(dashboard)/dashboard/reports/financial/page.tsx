import { SectionPlaceholder } from "@/components/layout/section-placeholder";

export default function FinancialReportPage() {
  return (
    <SectionPlaceholder
      title="Financial Report"
      ruleRef="Rules 22, 24, 25"
      description="Total sales (shakes + products), total pending khata, and collection summary split by payment method. Exportable to Excel/CSV and PDF."
    />
  );
}
