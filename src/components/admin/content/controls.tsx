"use client";

import { useId, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { inputClass } from "@/components/admin/fields";

type TextProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  max: number;
  error?: string;
  hint?: string;
  required?: boolean;
  multiline?: boolean;
  placeholder?: string;
};

/** Campo de texto con etiqueta, ayuda, error accesible y contador de caracteres. */
export function TextField({ label, value, onChange, max, error, hint, required, multiline, placeholder }: TextProps) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`, `${id}-count`].filter(Boolean).join(" ");
  const common = {
    id,
    value,
    maxLength: max,
    placeholder,
    required,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    className: inputClass,
  } as const;
  return (
    <div className="grid content-start gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-foreground">
          {label}
          {required && <span className="text-danger"> *</span>}
        </label>
        <span id={`${id}-count`} className={`text-xs tabular-nums ${value.length >= max ? "text-danger" : "text-muted"}`} aria-label={`${value.length} de ${max} caracteres`}>
          {value.length}/{max}
        </span>
      </div>
      {multiline ? <textarea {...common} rows={2} onChange={(e) => onChange(e.target.value)} /> : <input {...common} onChange={(e) => onChange(e.target.value)} />}
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function SelectField<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (value: T) => void; options: Array<{ value: T; label: string }> }) {
  const id = useId();
  return (
    <div className="grid content-start gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value as T)} className={inputClass}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

/** Interruptor accesible (role="switch"). */
export function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (checked: boolean) => void; hint?: string }) {
  return (
    <div className="flex items-start gap-3">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className="mt-0.5 inline-flex min-h-6 shrink-0 items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <span aria-hidden className={`relative h-6 w-11 rounded-full transition-colors ${checked ? "bg-primary-strong" : "bg-pending"}`}>
          <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${checked ? "left-[22px]" : "left-0.5"}`} />
        </span>
        <span className="sr-only">{label}</span>
      </button>
      <div>
        <p className="text-sm font-medium">{label}</p>
        {hint && <p className="text-xs text-muted">{hint}</p>}
      </div>
    </div>
  );
}

/** Tarjeta de un elemento de una lista (mensaje, diapositiva) con mover arriba/abajo y quitar. */
export function ListItem({ title, index, total, onMove, onRemove, children }: { title: string; index: number; total: number; onMove: (to: number) => void; onRemove: () => void; children: ReactNode }) {
  const btn = "grid size-9 place-items-center rounded-lg text-muted transition-colors hover:bg-surface hover:text-foreground disabled:opacity-30 disabled:hover:bg-transparent";
  return (
    <li className="rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between gap-2 border-b border-border py-1 pl-4 pr-1">
        <p className="text-sm font-semibold">{title}</p>
        <div className="flex items-center">
          <button type="button" onClick={() => onMove(index - 1)} disabled={index === 0} aria-label={`Subir ${title}`} className={btn}>
            <ArrowUp aria-hidden className="size-4" />
          </button>
          <button type="button" onClick={() => onMove(index + 1)} disabled={index === total - 1} aria-label={`Bajar ${title}`} className={btn}>
            <ArrowDown aria-hidden className="size-4" />
          </button>
          <button type="button" onClick={onRemove} disabled={total === 1} aria-label={`Quitar ${title}`} className={`${btn} hover:text-danger`}>
            <Trash2 aria-hidden className="size-4" />
          </button>
        </div>
      </div>
      <div className="grid gap-4 p-4">{children}</div>
    </li>
  );
}

/** Mueve un elemento dentro de un arreglo (sin mutarlo). */
export function move<T>(list: T[], from: number, to: number) {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}
