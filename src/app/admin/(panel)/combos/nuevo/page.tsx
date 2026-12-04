import type { Metadata } from "next";
import { comboInventory } from "@/app/admin/combo-actions";
import { ComboForm } from "@/components/admin/combo-form";
import { PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/admin/session";

export const metadata: Metadata = { title: "Nuevo combo" };

export default async function NewComboPage() {
  await requireAdmin();
  const inventory = await comboInventory();
  return (
    <>
      <PageHeader title="Nuevo combo" back={{ href: "/admin/combos", label: "Combos" }} />
      <ComboForm inventory={inventory} />
    </>
  );
}
