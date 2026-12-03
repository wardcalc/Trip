export function formatUZS(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return "—";
  return `${Math.round(amount).toLocaleString("en-US")} UZS`;
}

export function formatDuration(minutes: number | null | undefined): string {
  if (minutes === null || minutes === undefined) return "—";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h && m) return `${h}h ${m}m`;
  if (h) return `${h}h`;
  return `${m}m`;
}

export const MODE_META: Record<string, { label: string; icon: string }> = {
  train: { label: "Train", icon: "🚆" },
  shared_taxi: { label: "Shared taxi / minibus", icon: "🚐" },
  taxi: { label: "Taxi (car)", icon: "🚕" },
  shuttle: { label: "Shuttle bus", icon: "🚌" },
  car_hire: { label: "Car + driver", icon: "🚗" },
  combo: { label: "Train + taxi", icon: "🔀" },
  included: { label: "Included", icon: "✅" },
};

export const EXPENSE_CATEGORIES = [
  { value: "transport", label: "Transport (train / taxi)" },
  { value: "entry", label: "Entry tickets & permits" },
  { value: "stay", label: "Night stay" },
  { value: "food", label: "Food & drinks" },
  { value: "shopping", label: "Shopping & souvenirs" },
  { value: "other", label: "Other" },
];

export function categoryLabel(value: string): string {
  return EXPENSE_CATEGORIES.find((c) => c.value === value)?.label ?? value;
}
