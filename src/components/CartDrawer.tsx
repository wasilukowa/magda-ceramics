"use client";

import Image from "next/image";
import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useCart } from "@/hooks/useCart";
import { useCurrency } from "@/hooks/useCurrency";
import { getCartTotal, formatPrice } from "@/lib/helpers/currency";
import { cn } from "@/lib/utils";
import Price from "@/components/Price";
import { ButtonArrow, buttonClass } from "@/components/ui/button";
import SalesClosedNotice from "@/components/SalesClosedNotice";
import { SALES_CLOSED } from "@/content/data";
import { ButtonSize, NoticeVariant } from "@/contracts/shared";

export default function CartDrawer() {
  const { items, removeItem, isOpen, closeCart, soldOutIds, reservedIds } = useCart();
  const { currency } = useCurrency();
  const t = useTranslations("cart");

  const hasSoldOut = items.some((item) => soldOutIds.includes(item.id));
  // `total` z providera jest w złotówkach; tutaj potrzebna jest wybrana waluta,
  // więc liczymy z tych samych pozycji, ale przez getUnitPrice.
  const cartTotal = getCartTotal(
    items.filter((item) => !soldOutIds.includes(item.id)),
    currency
  );

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 bg-black/30 z-50"
        onClick={closeCart}
        aria-hidden
      />

      <div className="fixed top-0 right-0 h-full w-full max-w-sm bg-[var(--background)] z-50 flex flex-col shadow-xl">
        <div className="flex items-center justify-between px-6 py-5 border-b border-[var(--border)]">
          <span className="text-xs tracking-widest uppercase">{t("title")}</span>
          <button
            onClick={closeCart}
            aria-label={t("close")}
            className="text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
          {items.length === 0 ? (
            <p className="text-sm text-[var(--muted)] text-center mt-12">
              {t("empty")}
            </p>
          ) : (
            items.map((item) => {
              const isSoldOut = soldOutIds.includes(item.id);

              return (
              <div key={item.id} className={cn("flex gap-4", isSoldOut && "opacity-60")}>
                <Link href={{ pathname: "/product/[slug]", params: { slug: item.slug } }} onClick={closeCart}>
                  <div className="w-20 h-20 bg-[var(--color-ceramic)] flex-shrink-0 overflow-hidden">
                    {item.image && (
                      <Image
                        src={item.image}
                        alt={item.name}
                        width={80}
                        height={80}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                </Link>

                <div className="flex-1 min-w-0">
                  <Link
                    href={{ pathname: "/product/[slug]", params: { slug: item.slug } }}
                    onClick={closeCart}
                    className="text-xs tracking-widest uppercase leading-tight hover:text-[var(--muted)] transition-colors line-clamp-2"
                  >
                    {item.name}
                  </Link>
                  <Price
                    price={item.price}
                    className={cn(
                      "block text-sm text-[var(--muted)] mt-1",
                      isSoldOut && "line-through"
                    )}
                  />

                  {/* Sprzedana praca zostaje w koszyku, przekreślona i
                      podpisana. Ciche usunięcie byłoby dokładnie tym, czego
                      klient się boi: rzeczy znikają, a nikt nie mówi czemu.
                      Zarezerwowana (czeka na czyjąś wpłatę) dostaje
                      „niedostępne" — może jeszcze wrócić. */}
                  {isSoldOut && (
                    <p className="mt-1 text-[10px] tracking-widest uppercase text-[var(--color-error)]">
                      {reservedIds.includes(item.id) ? t("unavailable") : t("soldOut")}
                    </p>
                  )}

                  <div className="flex items-center mt-3">
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-[var(--muted)] hover:text-[var(--foreground)] transition-colors text-xs tracking-widest uppercase"
                      aria-label={t("removeItem", { name: item.name })}
                    >
                      {t("remove")}
                    </button>
                  </div>
                </div>
              </div>
              );
            })
          )}
        </div>

        {items.length > 0 && (
          <div className="px-6 py-6 border-t border-[var(--border)] space-y-4">
            <div className="flex justify-between text-sm">
              <span className="text-xs tracking-widest uppercase text-[var(--muted)]">{t("total")}</span>
              <span className="tracking-wide">
                {formatPrice(cartTotal, currency)}
              </span>
            </div>
            <p className="text-xs text-[var(--muted)]">{t("shipping")}</p>
            {SALES_CLOSED ? (
              // Koszyk zostaje (prace czekają do otwarcia), tylko do kasy
              // nie ma przejścia.
              <SalesClosedNotice variant={NoticeVariant.Inline} />
            ) : hasSoldOut ? (
              // Kasa i tak odmówi koszyka ze sprzedaną pracą, więc lepiej
              // powiedzieć to tutaj niż wpuścić klienta w formularz adresu.
              <p className="text-xs text-[var(--color-error)]">
                {t("soldOutHint")}
              </p>
            ) : (
              <Link
                href="/checkout"
                onClick={closeCart}
                className={buttonClass({ size: ButtonSize.Block })}
              >
                {t("checkout")}
                <ButtonArrow />
              </Link>
            )}
          </div>
        )}
      </div>
    </>
  );
}
