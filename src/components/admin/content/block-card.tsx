"use client";

import { useState, useTransition, type ReactNode } from "react";
import { ExternalLink, RotateCcw } from "lucide-react";
import type { FormState } from "@/types/admin";
import type { ContentBlock, SiteContent } from "@/types/site-content";
import { resetContentAction, saveContentAction } from "@/app/admin/content-actions";
import { Alert } from "@/components/admin/fields";

type Props<K extends ContentBlock> = {
  block: K;
  title: string;
  description: string;
  saved: SiteContent[K];
  defaults: SiteContent[K];
  edited: boolean;
  /** Dónde se ve en la tienda. */
  where?: { href: string; label: string };
  preview?: (value: SiteContent[K]) => ReactNode;
  children: (value: SiteContent[K], set: (next: SiteContent[K]) => void, errors: Record<string, string>) => ReactNode;
};

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Bloque editable del contenido: vista previa en vivo, campos y acciones. Los cambios no se
 * publican hasta pulsar "Publicar cambios".
 */
export function BlockCard<K extends ContentBlock>({ block, title, description, saved, defaults, edited, where, preview, children }: Props<K>) {
  const [value, setValue] = useState(saved);
  const [baseline, setBaseline] = useState(saved);
  const [isEdited, setIsEdited] = useState(edited);
  const [state, setState] = useState<FormState>(undefined);
  const [pending, startTransition] = useTransition();
  const [action, setAction] = useState<"save" | "reset" | null>(null);
  const dirty = !same(value, baseline);

  /** Publica o restaura y, si sale bien, lo guardado pasa a ser la nueva referencia. */
  function submit(kind: "save" | "reset") {
    const form = new FormData();
    form.set("block", block);
    if (kind === "save") form.set("payload", JSON.stringify(value));
    const sent = value;
    setAction(kind);
    startTransition(async () => {
      const result = kind === "save" ? await saveContentAction(undefined, form) : await resetContentAction(undefined, form);
      setState(result);
      if (!result?.success) return;
      const next = kind === "save" ? sent : defaults;
      setValue(next);
      setBaseline(next);
      setIsEdited(kind === "save" && !same(sent, defaults));
    });
  }

  const errors = state?.fieldErrors ?? {};
  const saving = pending && action === "save";
  const busy = pending;

  return (
    <section id={block} aria-labelledby={`${block}-title`} className="scroll-mt-24 overflow-hidden rounded-2xl border border-border bg-card shadow-card">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border p-4 sm:p-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id={`${block}-title`} className="text-lg font-bold">
              {title}
            </h2>
            {isEdited ? (
              <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-medium text-primary-strong">Editado</span>
            ) : (
              <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs font-medium text-muted">Original</span>
            )}
          </div>
          <p className="mt-1 text-sm text-muted">{description}</p>
        </div>
        {where && (
          <a href={where.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-primary-strong hover:bg-primary-soft">
            {where.label} <ExternalLink aria-hidden className="size-3.5" />
          </a>
        )}
      </header>

      {preview && (
        <div className="border-b border-border bg-background p-4 sm:p-6">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[.14em] text-muted">Vista previa</p>
          <div className="pointer-events-none select-none" aria-hidden inert>
            {preview(value)}
          </div>
        </div>
      )}

      <div className="grid gap-5 p-4 sm:p-6">{children(value, setValue, errors)}</div>

      <footer className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 border-t border-border bg-card/95 p-4 backdrop-blur sm:px-6">
        <div className="min-w-0 flex-1" aria-live="polite">
          {state?.error ? (
            <Alert>{state.error}</Alert>
          ) : state?.success && !dirty ? (
            <Alert tone="success">{state.success}</Alert>
          ) : dirty ? (
            <p className="flex items-center gap-2 text-sm font-medium text-accent-text">
              <span aria-hidden className="size-2 rounded-full bg-accent" /> Cambios sin publicar
            </p>
          ) : (
            <p className="text-sm text-muted">Sin cambios pendientes.</p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isEdited && (
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                if (window.confirm(`¿Restaurar "${title}" a los valores originales? Se perderán los cambios publicados.`)) submit("reset");
              }}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-muted hover:bg-surface hover:text-foreground disabled:opacity-50"
            >
              <RotateCcw aria-hidden className="size-4" /> Restaurar original
            </button>
          )}
          {dirty && (
            <button type="button" disabled={busy} onClick={() => setValue(baseline)} className="inline-flex min-h-11 items-center rounded-lg border border-border px-4 text-sm font-semibold hover:bg-surface disabled:opacity-50">
              Descartar
            </button>
          )}
          <button
            type="button"
            disabled={!dirty || busy}
            onClick={() => submit("save")}
            className="inline-flex min-h-11 items-center rounded-lg bg-primary-strong px-5 text-sm font-semibold text-white transition-colors hover:bg-navy disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Publicando…" : "Publicar cambios"}
          </button>
        </div>
      </footer>
    </section>
  );
}
