import "server-only";
import type { ContentBlock, SiteContent } from "@/types/site-content";
import { defaultSiteContent } from "@/lib/site-content";
import { mutate, read } from "@/lib/server/db";

/** Contenido vigente: lo editado en el panel encima de los valores originales. */
export async function getSiteContent(): Promise<SiteContent> {
  const stored = await read((d) => d.content ?? {});
  const defaults = defaultSiteContent();
  return {
    ...defaults,
    ...stored,
    // Los títulos se combinan por sección, así una sección nueva conserva su título original.
    sectionTitles: { ...defaults.sectionTitles, ...stored.sectionTitles },
  };
}

/** Bloques que se han editado (para mostrar "Editado" en el panel). */
export const editedBlocks = () => read((d) => Object.keys(d.content ?? {}) as ContentBlock[]);

export function saveContentBlock<K extends ContentBlock>(block: K, value: SiteContent[K]) {
  return mutate((d) => {
    d.content = { ...d.content, [block]: value };
  });
}

export function resetContentBlock(block: ContentBlock) {
  return mutate((d) => {
    if (!d.content) return;
    const next = { ...d.content };
    delete next[block];
    d.content = next;
  });
}
