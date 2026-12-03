import type { ReactNode } from "react";

export const styles = {
  page: "mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8",
  card: "rounded-2xl bg-white shadow-sm ring-1 ring-stone-200/80",
  btn:
    "inline-flex cursor-pointer items-center justify-center rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 active:scale-[0.98]",
  btnSoft:
    "inline-flex cursor-pointer items-center justify-center rounded-xl bg-teal-50 px-3 py-1.5 text-sm font-semibold text-teal-800 ring-1 ring-teal-200 transition hover:bg-teal-100",
  btnGhost:
    "inline-flex cursor-pointer items-center justify-center rounded-xl px-3 py-1.5 text-sm font-medium text-stone-600 ring-1 ring-stone-200 transition hover:bg-stone-50",
  btnDanger:
    "inline-flex cursor-pointer items-center justify-center rounded-xl px-3 py-1.5 text-sm font-medium text-rose-700 ring-1 ring-rose-200 transition hover:bg-rose-50",
  inputBase:
    "rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 shadow-sm placeholder:text-stone-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-200",
  input:
    "w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 shadow-sm placeholder:text-stone-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-200",
  label: "mb-1 block text-xs font-semibold uppercase tracking-wide text-stone-500",
};

const TONES = {
  teal: "bg-teal-50 text-teal-800 ring-teal-200",
  amber: "bg-amber-50 text-amber-800 ring-amber-200",
  rose: "bg-rose-50 text-rose-700 ring-rose-200",
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  sky: "bg-sky-50 text-sky-800 ring-sky-200",
  stone: "bg-stone-100 text-stone-700 ring-stone-200",
  violet: "bg-violet-50 text-violet-700 ring-violet-200",
} as const;

export type Tone = keyof typeof TONES;

export function Badge({ tone = "stone", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${TONES[tone]}`}
    >
      {children}
    </span>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-3xl">
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-teal-700">{eyebrow}</p>
        )}
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">{title}</h1>
        {description && <p className="mt-2 text-sm leading-6 text-stone-600 sm:text-base">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function SectionTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-lg font-semibold tracking-tight text-stone-900">{children}</h2>
      {aside}
    </div>
  );
}

export function Stat({
  label,
  value,
  hint,
  tone = "teal",
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  tone?: Tone;
}) {
  return (
    <div className={styles.card + " p-5"}>
      <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">{label}</p>
      <p className="mt-2 text-2xl font-bold tracking-tight text-stone-900">{value}</p>
      {hint && (
        <p className="mt-1 text-xs text-stone-500">
          <span className={`mr-1 inline-block h-2 w-2 rounded-full align-middle ${dotFor(tone)}`} />
          {hint}
        </p>
      )}
    </div>
  );
}

function dotFor(tone: Tone) {
  switch (tone) {
    case "amber":
      return "bg-amber-500";
    case "rose":
      return "bg-rose-500";
    case "emerald":
      return "bg-emerald-500";
    case "sky":
      return "bg-sky-500";
    case "violet":
      return "bg-violet-500";
    default:
      return "bg-teal-600";
  }
}

/** Photo with a styled fallback when no verified photo is available. */
export function PlaceImage({
  src,
  alt,
  className = "",
  emoji = "📍",
}: {
  src: string | null | undefined;
  alt: string;
  className?: string;
  emoji?: string;
}) {
  if (!src) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-teal-700 via-teal-500 to-amber-400 ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="text-4xl drop-shadow-sm">{emoji}</span>
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} loading="lazy" className={`object-cover ${className}`} />
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-stone-300 bg-white/60 p-6 text-center text-sm text-stone-500">
      {children}
    </div>
  );
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "Date not set";
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}
