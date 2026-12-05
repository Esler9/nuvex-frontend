import type { Metadata } from "next";
import { ContentEditor } from "@/components/admin/content/content-editor";
import { PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/admin/session";
import { defaultSiteContent } from "@/lib/site-content";
import { siteConfig } from "@/lib/site-config";
import { editedBlocks, getSiteContent } from "@/lib/server/site-content";

export const metadata: Metadata = { title: "Contenido del sitio" };

export default async function ContentPage() {
  await requireAdmin();
  const [content, edited] = await Promise.all([getSiteContent(), editedBlocks()]);
  // Nombre de cada tira para las etiquetas del formulario (su título original).
  const sectionNames = Object.fromEntries([...siteConfig.homeSections.map((s) => [s.slug, `Tira “${s.title}”`]), ["combos", "Tira de combos"]]);
  return (
    <>
      <PageHeader
        title="Contenido del sitio"
        description="Cambia los banners y títulos de la tienda. Revisa la vista previa y pulsa “Publicar cambios”: se ven en la tienda al instante."
      />
      <ContentEditor content={content} defaults={defaultSiteContent()} edited={edited} sectionNames={sectionNames} />
    </>
  );
}
