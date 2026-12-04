import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { comboInventory } from "@/app/admin/combo-actions";
import { ComboForm } from "@/components/admin/combo-form";
import { PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/admin/session";
import { getCombo } from "@/lib/server/combos";

export const metadata: Metadata = { title: "Editar combo" };

export default async function EditComboPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const combo = await getCombo((await params).id.slice(0, 40));
  if (!combo) notFound();
  const inventory = await comboInventory();
  return (
    <>
      <PageHeader title={combo.name} back={{ href: "/admin/combos", label: "Combos" }} />
      <ComboForm combo={combo} inventory={inventory} />
    </>
  );
}
