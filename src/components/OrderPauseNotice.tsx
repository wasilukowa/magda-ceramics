"use client";

import { useTranslations } from "next-intl";
import { ORDER_PAUSE_NOTICE } from "@/content/data";
import { NoticeVariant, OrderPauseNoticeProps } from "@/contracts/shared";
import { cn } from "@/lib/utils";

// Komponent kliencki, bo stoi i w nagłówku (kliencki), i na stronie produktu
// (serwerowa) — tłumaczenie bierze wtedy z providera, a nie z nagłówków
// żądania, które odebrałyby stronie produktu statyczność.
const VARIANTS: Record<NoticeVariant, string> = {
  // Pełne bordo z jasnym napisem, na całą szerokość — nie da się przeoczyć.
  [NoticeVariant.Bar]:
    "bg-[var(--color-notice)] text-[var(--color-notice-foreground)] px-6 py-2.5 text-[11px] font-medium leading-snug tracking-[0.15em] uppercase",
  // Bordowa ramka i napis — wyraźna, ale nie przytłacza przycisku pod nią.
  [NoticeVariant.Inline]:
    "border border-[var(--color-notice-text)] text-[var(--color-notice-text)] px-4 py-3 text-xs font-medium leading-relaxed tracking-wide",
};

export default function OrderPauseNotice({ variant, className }: OrderPauseNoticeProps) {
  const t = useTranslations("orderPause");

  if (!ORDER_PAUSE_NOTICE) return null;

  return <p className={cn("text-center", VARIANTS[variant], className)}>{t("notice")}</p>;
}
