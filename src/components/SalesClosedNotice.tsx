"use client";

import { useTranslations } from "next-intl";
import { SALES_CLOSED } from "@/content/data";
import { NoticeProps } from "@/contracts/shared";
import { noticeClass } from "@/components/ui/notice";

// „Sprzedaż wstrzymana do …" — belka w nagłówku, ramka w koszyku i w kasie
// (włącznik SALES_CLOSED w content/data.ts). Kliencki z tego samego powodu
// co OrderPauseNotice.
export default function SalesClosedNotice({ variant, className }: NoticeProps) {
  const t = useTranslations("salesClosed");

  if (!SALES_CLOSED) return null;

  return <p className={noticeClass(variant, className)}>{t("notice")}</p>;
}
