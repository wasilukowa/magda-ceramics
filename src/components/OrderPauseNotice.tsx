"use client";

import { useTranslations } from "next-intl";
import { ORDER_PAUSE_NOTICE, SALES_CLOSED } from "@/content/data";
import { NoticeProps } from "@/contracts/shared";
import { noticeClass } from "@/components/ui/notice";

// Komponent kliencki, bo stoi i w nagłówku (kliencki), i na stronie produktu
// (serwerowa) — tłumaczenie bierze wtedy z providera, a nie z nagłówków
// żądania, które odebrałyby stronie produktu statyczność.
export default function OrderPauseNotice({ variant, className }: NoticeProps) {
  const t = useTranslations("orderPause");

  // Przy wstrzymanej sprzedaży termin realizacji nic nie znaczy — wtedy mówi
  // SalesClosedNotice.
  if (!ORDER_PAUSE_NOTICE || SALES_CLOSED) return null;

  return <p className={noticeClass(variant, className)}>{t("notice")}</p>;
}
