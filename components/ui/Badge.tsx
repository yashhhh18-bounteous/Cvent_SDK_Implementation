import { cn } from "@/lib/utils";

type BadgeTone = "gold" | "navy" | "neutral";

const toneClasses: Record<BadgeTone, string> = {
  gold: "bg-gold-soft text-navy border-gold/50",
  navy: "bg-navy/10 text-navy border-navy/20",
  neutral: "bg-white text-slate-700 border-border",
};

interface BadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}

export function Badge({ children, tone = "neutral", className }: BadgeProps) {
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium", toneClasses[tone], className)}>
      {children}
    </span>
  );
}
