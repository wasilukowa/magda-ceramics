"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import SalesClosedNotice from "@/components/SalesClosedNotice";
import { NoticeVariant } from "@/contracts/shared";

// Kasa przy wstrzymanej sprzedaży (SALES_CLOSED w content/data.ts): zamiast
// formularza informacja z datą i powrót do sklepu. Koszyk zostaje nietknięty.
export default function CheckoutClosed() {
  const t = useTranslations();

  return (
    <div className="max-w-xl mx-auto px-6 py-24 text-center space-y-6">
      <h1 className="text-xs tracking-widest uppercase">{t("checkout.title")}</h1>
      <SalesClosedNotice variant={NoticeVariant.Inline} />
      <p className="text-sm text-[var(--muted)]">{t("salesClosed.browse")}</p>
      <Link
        href="/shop"
        className="inline-block text-xs tracking-widest uppercase hover:text-[var(--muted)] transition-colors"
      >
        {t("checkout.backToShop")}
      </Link>
    </div>
  );
}
