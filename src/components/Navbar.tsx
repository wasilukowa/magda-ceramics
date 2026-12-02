"use client";

import ThemedImage from "@/components/ThemedImage";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useCart } from "@/hooks/useCart";
import CurrencySwitcher from "@/components/CurrencySwitcher";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import ThemeToggle from "@/components/ThemeToggle";
import ThemeSwitcher from "@/components/ThemeSwitcher";
import StudioMenu from "@/components/StudioMenu";
import { useWishlist } from "@/hooks/useWishlist";
import { AccountIconLink, AccountMenuLink } from "@/components/AccountLink";
import { INSTAGRAM_URL, STUDIO_LINKS } from "@/content/data";
import { CategoryNavigationProps, NoticeVariant } from "@/contracts/shared";
import OrderPauseNotice from "@/components/OrderPauseNotice";
import SalesClosedNotice from "@/components/SalesClosedNotice";
import { getCategoryLabel } from "@/lib/helpers/category";
import { cn } from "@/lib/utils";

// Po ilu pikselach przewinięcia nagłówek się zwija — i poniżej ilu wraca do
// pełnego rozmiaru. Dwa progi zamiast jednego, bo jeden dawał drganie: dość
// było, żeby pozycja przewinięcia drgnęła o piksel wokół granicy, a nagłówek
// zaczynał się przełączać w kółko. Między 8 a 24 px zostaje to, co było.
const SHRINK_AT = 24;
const GROW_BELOW = 8;

// „Sklep" to jedyna pozycja menu, która prowadzi do sprzedaży, więc jako jedyna
// jest wytłuszczona i ma szersze odstępy między literami. Reszta paska zostaje
// cienka — wyróżnienie działa właśnie dlatego, że jest jedno.
const SHOP_LINK_CLASS = "font-semibold tracking-[0.2em]";

// Ikonki w nagłówku mają 22 px, a palec potrzebuje pola około 44 × 44 px.
// Na telefonie rośnie więc samo pole dotyku: niewidoczna warstwa wystaje
// 11 px z każdej strony ikonki. Nie zajmuje miejsca w układzie, więc pasek nie
// robi się wyższy, a ikonki zostają tej samej wielkości. Od 768 px klika się
// myszką i zostaje jak było.
const TAP_AREA_CLASS =
  "relative before:absolute before:-inset-[11px] before:content-[''] md:before:hidden";

export default function Navbar({ categories }: CategoryNavigationProps) {
  const [shopOpen, setShopOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { itemCount, openCart } = useCart();
  const { count: wishlistCount } = useWishlist();
  const t = useTranslations();

  // Nagłówek zajmował na stałe ~150 px, czyli jedną piątą ekranu telefonu.
  // Po przewinięciu logo i odstępy schodzą do mniejszego rozmiaru, a pasek
  // zostaje. Nasłuch jest pasywny, a stan zmienia się tylko przy przejściu
  // przez próg — nie przy każdym pikselu przewijania.
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const sync = () => {
      setScrolled((prev) => {
        if (!prev && window.scrollY > SHRINK_AT) return true;
        if (prev && window.scrollY < GROW_BELOW) return false;
        return prev;
      });
    };

    // Strona mogła zostać otwarta już przewinięta (odświeżenie, powrót wstecz).
    const initial = requestAnimationFrame(sync);
    window.addEventListener("scroll", sync, { passive: true });

    return () => {
      cancelAnimationFrame(initial);
      window.removeEventListener("scroll", sync);
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 bg-[var(--color-navbar)]">
      {/* Bordowa belka o terminie realizacji albo o wstrzymanej sprzedaży
          (włączniki w content/data.ts; naraz świeci najwyżej jedna). Stoi
          W przyklejonym nagłówku, więc jest widoczna także po przewinięciu,
          a rozwijane menu telefonu liczy jej wysokość razem z nagłówkiem. Ma
          stałą wysokość, więc nie wpływa na zwijanie. */}
      <OrderPauseNotice variant={NoticeVariant.Bar} />
      <SalesClosedNotice variant={NoticeVariant.Bar} />

      {/* Waluta, język i tryb ciemny nad logo, z prawej (decyzja Natalii
          2026-10-20) — żeby w pasku menu zostało więcej miejsca. Tylko od
          768 px: telefon ma je w rozwijanym menu. Po przewinięciu pasek się
          zwija i na górze zostaje samo logo. `invisible` zdejmuje przyciski
          z kolejki Tab, gdy ich nie widać. Pasek zajmuje miejsce górnego
          odstępu logo (od 768 px logo ma `pt-0`), więc nagłówek nie urósł
          i zwija się o tyle samo, co wcześniej. */}
      <div
        className={cn(
          "hidden md:grid motion-safe:transition-all motion-safe:duration-300",
          scrolled ? "grid-rows-[0fr] opacity-0 invisible" : "grid-rows-[1fr]"
        )}
      >
        <div className="overflow-hidden">
          <div className="max-w-[1200px] mx-auto flex items-center justify-end gap-6 px-6 pt-3 text-[var(--foreground)]">
            <CurrencySwitcher />
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </div>
      </div>

      {/* Logo row */}
      {/* The logo is 5.17:1, so h-20 alone measures 414px — wider than a 390px
          phone. Height steps up with the viewport, and px-6 plus max-w-full
          keep it inside the screen whatever the device. */}
      <div
        className={cn(
          "max-w-[1200px] mx-auto flex justify-center px-6 motion-safe:transition-all motion-safe:duration-300",
          scrolled ? "pt-3 pb-2" : "pt-8 md:pt-0 pb-6"
        )}
      >
        {/* Odkąd „Strona główna" zniknęła z menu, to logo jest jedyną drogą
            na stronę główną — więc mówi wprost, dokąd prowadzi. Sam `alt`
            zdjęcia brzmiałby „Magda Ceramics" i nie zdradzał, że to odnośnik
            do strony głównej. Warstwa wyżej niż ikonki: po zwinięciu
            nagłówka pole dotyku serca (TAP_AREA_CLASS) sięga 3 px w dół logo,
            a tam ma wygrywać logo. */}
        <Link
          href="/"
          aria-label={t("nav.homeLink")}
          className="relative z-10 block max-w-full"
        >
          <ThemedImage
            src="/logo.svg"
            darkSrc="/logo-dark.svg"
            alt="Magda Ceramics"
            width={501}
            height={97}
            loading="eager"
            className={cn(
              "w-auto max-w-full object-contain motion-safe:transition-all motion-safe:duration-300",
              scrolled ? "h-8 md:h-10" : "h-12 sm:h-16 md:h-20"
            )}
          />
        </Link>
      </div>

      {/* Nav row. The icons used to sit in an absolutely positioned box, so
          they reserved no space and simply lay on top of the centred menu —
          around 768px "KONTAKT" ran into the PLN/EN switchers. Now the row is
          three flex columns: a spacer, the menu, the icons. The menu stays
          centred while there is room and slides left instead of colliding when
          there is not. */}
      <div
        className={cn(
          "max-w-[1200px] mx-auto flex items-center gap-4 px-6 motion-safe:transition-all motion-safe:duration-300",
          scrolled ? "pb-3" : "pb-6"
        )}
      >

        <div className="flex-1 min-w-0" aria-hidden="true" />

        {/* Desktop nav — centered */}
        <ul className="hidden md:flex shrink-0 items-center gap-5 lg:gap-10 text-sm tracking-widest uppercase text-[var(--foreground)]">
          {/* Kolejność od 2026-10-20 (decyzja Natalii): najpierw to, co
              sprzedaje, potem „O mnie" jako zwykły link, a Moja ceramika,
              Opinie i Kontakt pod „Pracownią". */}
          <li
            className="relative"
            onMouseEnter={() => setShopOpen(true)}
            onMouseLeave={() => setShopOpen(false)}
          >
            <Link href="/shop" className={cn(SHOP_LINK_CLASS, "flex items-center gap-1.5 hover:opacity-60 transition-opacity")}>
              {t("nav.shop")}
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </Link>

            {shopOpen && (
              <ul className="absolute top-full left-1/2 -translate-x-1/2 bg-[var(--color-navbar)] border border-[var(--color-navbar-border)] min-w-[160px] shadow-sm">
                <li>
                  <Link href="/shop" className="block px-5 py-3 text-xs tracking-widest uppercase hover:bg-[var(--color-navbar-hover)] transition-colors">
                    {t("categories.all")}
                  </Link>
                </li>
                {categories.map((cat) => (
                  <li key={cat.slug}>
                    <Link href={{ pathname: "/shop/[category]", params: { category: cat.slug } }} className="block px-5 py-3 text-xs tracking-widest uppercase hover:bg-[var(--color-navbar-hover)] transition-colors">
                      {getCategoryLabel(t, cat)}
                    </Link>
                  </li>
                ))}
                {/* Archiwum na końcu i za kreską: to nie jest kolejna kategoria
                    do kupienia, tylko to, co już się sprzedało. */}
                <li className="border-t border-[var(--color-navbar-border)]">
                  <Link href="/shop/archive" className="block px-5 py-3 text-xs tracking-widest uppercase hover:bg-[var(--color-navbar-hover)] transition-colors">
                    {t("nav.archive")}
                  </Link>
                </li>
              </ul>
            )}
          </li>

          <li>
            <Link href="/about" className="hover:opacity-60 transition-opacity">
              {t("nav.about")}
            </Link>
          </li>

          <StudioMenu />

          <li>
            {/* W pasku krótko: pełne „Pytania i odpowiedzi" mierzy 190 px i przy
                768 px wypycha menu na przełączniki — ten sam problem, co W7
                w audycie. Nazwa strony, stopka i menu telefonu zostają pełne. */}
            <Link href="/faq" className="hover:opacity-60 transition-opacity">
              {t("nav.faqShort")}
            </Link>
          </li>

          <li>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="flex items-center hover:opacity-60 transition-opacity"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none" />
              </svg>
            </a>
          </li>
        </ul>

        {/* Right icons. Na telefonie odstęp 22 px zamiast 16: przy 16 pola
            dotyku sąsiednich ikonek (44 px) nachodziłyby na siebie. */}
        <div className="flex-1 flex items-center justify-end gap-[22px] md:gap-4 lg:gap-5 text-[var(--foreground)]">
          <AccountIconLink className="hidden md:block hover:opacity-60 transition-opacity" />

          {/* Bez licznika (decyzja Natalii 2026-10-07): pusta lista to sam
              obrys w kolorze ikon, a gdy coś na niej jest, serce wypełnia się
              turkusem ulubionych. */}
          <Link href="/wishlist" aria-label={t("nav.wishlist")} className={cn(TAP_AREA_CLASS, "hover:opacity-60 transition-opacity")}>
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill={wishlistCount > 0 ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="1.5"
              className={cn(wishlistCount > 0 && "text-[var(--color-heart)]")}
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </Link>

          <button onClick={openCart} aria-label={t("nav.cart")} className={cn(TAP_AREA_CLASS, "hover:opacity-60 transition-opacity")}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
              <path d="M3 6h18" />
              <path d="M16 10a4 4 0 01-8 0" />
            </svg>
            {itemCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-[var(--foreground)] text-[var(--color-navbar)] text-[9px] w-4 h-4 rounded-full flex items-center justify-center leading-none">
                {itemCount > 9 ? "9+" : itemCount}
              </span>
            )}
          </button>

          <button
            className={cn(TAP_AREA_CLASS, "md:hidden hover:opacity-60 transition-opacity")}
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={t(mobileOpen ? "nav.menuClose" : "nav.menuOpen")}
            aria-expanded={mobileOpen}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              {mobileOpen ? (
                <path d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path d="M3 12h18M3 6h18M3 18h18" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu. Bywa dłuższe niż ekran, a przyklejony nagłówek nie
          przewija się razem ze stroną — dół menu (waluta, wygląd) był nie do
          osiągnięcia (2026-10-20). Dlatego menu leży pod nagłówkiem
          (`absolute top-full`) i przewija się samo, najwyżej do dołu ekranu:
          100% to tu wysokość nagłówka, więc liczy się też po jego zwinięciu.
          Logo, ikonki i krzyżyk zostają na miejscu. */}
      {mobileOpen && (
        <div className="md:hidden absolute top-full inset-x-0 max-h-[calc(100dvh-100%)] overflow-y-auto overscroll-contain border-t border-[var(--color-navbar-border)] bg-[var(--color-navbar)]">
          <div className="max-w-[1200px] mx-auto px-6 py-5">
            <ul className="flex flex-col gap-5 text-sm tracking-widest uppercase text-[var(--foreground)]">
              <li>
                <Link href="/shop" className={SHOP_LINK_CLASS} onClick={() => setMobileOpen(false)}>
                  {t("nav.shop")} — {t("categories.all")}
                </Link>
              </li>
              {categories.map((cat) => (
                <li key={cat.slug} className="pl-4">
                  <Link href={{ pathname: "/shop/[category]", params: { category: cat.slug } }} onClick={() => setMobileOpen(false)}>
                    {getCategoryLabel(t, cat)}
                  </Link>
                </li>
              ))}
              <li className="pl-4">
                <Link href="/shop/archive" onClick={() => setMobileOpen(false)}>
                  {t("nav.archive")}
                </Link>
              </li>
              <li><Link href="/about" onClick={() => setMobileOpen(false)}>{t("nav.about")}</Link></li>
              {/* „Pracownia" bez własnej strony — tu zwykły nagłówek nad trzema
                  wciętymi linkami, w tym samym kolorze co reszta menu (szary
                  wyglądał na wyłączony — uwaga Natalii 2026-10-20). */}
              <li>{t("nav.studio")}</li>
              {STUDIO_LINKS.map((item) => (
                <li key={item.route} className="pl-4">
                  <Link href={item.route} onClick={() => setMobileOpen(false)}>
                    {t(`nav.${item.labelKey}`)}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/faq" onClick={() => setMobileOpen(false)}>
                  {t("nav.faq")}
                </Link>
              </li>
              <li>
                <Link href="/wishlist" onClick={() => setMobileOpen(false)}>
                  {t("nav.wishlist")}
                  {wishlistCount > 0 ? ` (${wishlistCount})` : ""}
                </Link>
              </li>
              <li>
                <AccountMenuLink onNavigate={() => setMobileOpen(false)} />
              </li>
              <li>
                <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" onClick={() => setMobileOpen(false)}>
                  Instagram
                </a>
              </li>
              {/* Ustawienia jako osobna grupa: wcześniej język i waluta stały
                  w jednym ciągu z linkami nawigacji, w innej typografii, i
                  wyglądały jak doklejone. */}
              <li className="mt-2 pt-5 border-t border-[var(--color-navbar-border)] flex flex-col gap-4">
                <span className="flex items-center justify-between gap-4">
                  <span className="text-xs tracking-widest uppercase text-[var(--muted)]">
                    {t("nav.language")}
                  </span>
                  <LanguageSwitcher />
                </span>
                <span className="flex items-center justify-between gap-4">
                  <span className="text-xs tracking-widest uppercase text-[var(--muted)]">
                    {t("nav.currency")}
                  </span>
                  <CurrencySwitcher />
                </span>
                <span className="flex items-center justify-between gap-4">
                  <span className="text-xs tracking-widest uppercase text-[var(--muted)]">
                    {t("nav.theme")}
                  </span>
                  <ThemeSwitcher />
                </span>
              </li>
            </ul>
          </div>
        </div>
      )}
    </header>
  );
}
