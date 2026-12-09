interface StatusBadgeProps {
  status: string;
}

const STYLES: Record<string, { dot: string; text: string; bg: string }> = {
  approved: {
    dot: "bg-emerald-400",
    text: "text-emerald-300",
    bg: "bg-emerald-500/10 border-emerald-500/20",
  },
  accepted: {
    dot: "bg-emerald-400",
    text: "text-emerald-300",
    bg: "bg-emerald-500/10 border-emerald-500/20",
  },
  pending: {
    dot: "bg-amber-400",
    text: "text-amber-300",
    bg: "bg-amber-500/10 border-amber-500/20",
  },
  unread: {
    dot: "bg-teal-400",
    text: "text-teal-300",
    bg: "bg-teal-500/10 border-teal-500/20",
  },
  rejected: {
    dot: "bg-rose-400",
    text: "text-rose-300",
    bg: "bg-rose-500/10 border-rose-500/20",
  },
  suspended: {
    dot: "bg-rose-400",
    text: "text-rose-300",
    bg: "bg-rose-500/10 border-rose-500/20",
  },
  admin: {
    dot: "bg-teal-400",
    text: "text-teal-300",
    bg: "bg-teal-500/10 border-teal-500/20",
  },
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const key = status.toLowerCase();
  const style = STYLES[key] ?? {
    dot: "bg-text-muted",
    text: "text-text-secondary",
    bg: "bg-surface border-line",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize ${style.bg} ${style.text}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {status}
    </span>
  );
}
