import { NoticeVariant } from "@/contracts/shared";
import { cn } from "@/lib/utils";

// Wspólny wygląd bordowych informacji sklepu — o przerwie w realizacji
// (OrderPauseNotice) i o wstrzymanej sprzedaży (SalesClosedNotice).
const VARIANTS: Record<NoticeVariant, string> = {
  // Pełne bordo z jasnym napisem, na całą szerokość — nie da się przeoczyć.
  [NoticeVariant.Bar]:
    "bg-[var(--color-notice)] text-[var(--color-notice-foreground)] px-6 py-2.5 text-[11px] font-medium leading-snug tracking-[0.15em] uppercase",
  // Bordowa ramka i napis — wyraźna, ale nie przytłacza przycisku pod nią.
  [NoticeVariant.Inline]:
    "border border-[var(--color-notice-text)] text-[var(--color-notice-text)] px-4 py-3 text-xs font-medium leading-relaxed tracking-wide",
};

export const noticeClass = (variant: NoticeVariant, className?: string): string =>
  cn("text-center", VARIANTS[variant], className);
