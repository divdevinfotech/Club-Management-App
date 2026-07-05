import { SectionPlaceholder } from "@/components/layout/section-placeholder";

export default function InventoryPage() {
  return (
    <SectionPlaceholder
      title="Inventory"
      ruleRef="Rules 19, 20"
      description="Multi-location stock (Club 1, Home, Godown …) with one primary location. Products at zero quantity in a location show an Out-of-Stock badge."
    />
  );
}
