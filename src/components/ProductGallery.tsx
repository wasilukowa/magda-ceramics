"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { ProductGalleryProps } from "@/contracts/shared";

// Galeria na stronie produktu. Duże zdjęcia stoją obok siebie na torze
// przewijanym w poziomie ze „snapowaniem" — tak jak karuzela prac na stronie
// głównej — więc na telefonie przesuwa się je palcem na boki, a na gładziku
// dwoma palcami (prośba Natalii 2026-11-20). Dotyk działa bez JavaScriptu,
// także zanim strona się nawodni. Miniaturki pod spodem zostają.
export default function ProductGallery({ images, productName }: ProductGalleryProps) {
  const t = useTranslations("product");
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  // Które zdjęcie jest teraz na ekranie — po nim podświetla się miniaturka.
  // Każde zdjęcie ma pełną szerokość toru, więc wystarczy podzielić.
  const sync = () => {
    const track = trackRef.current;
    if (!track || track.clientWidth === 0) return;
    setActive(Math.round(track.scrollLeft / track.clientWidth));
  };

  const show = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    // ‼️ Natychmiast, nie płynnie: na torze ze „snapowaniem" Chrome kasuje
    // płynne przewinięcie (patrz ProductCarousel).
    track.scrollTo({ left: index * track.clientWidth, behavior: "instant" });
    setActive(index);
  };

  if (images.length === 0) {
    return (
      <div className="aspect-square bg-[var(--color-ceramic)] flex items-center justify-center text-[var(--muted)] text-xs tracking-widest uppercase">
        {t("noImage")}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* `snap-always` — jedno przesunięcie palcem to jedno zdjęcie, nawet
          przy mocnym machnięciu. `overscroll-x-contain` — przesunięcie za
          ostatnie zdjęcie nie cofa przeglądarki do poprzedniej strony. */}
      <div
        ref={trackRef}
        onScroll={sync}
        className="flex aspect-square snap-x snap-mandatory overflow-x-auto overscroll-x-contain no-scrollbar bg-[var(--color-ceramic)]"
      >
        {images.map((img, i) => (
          <div key={i} className="h-full w-full shrink-0 snap-center snap-always">
            <Image
              src={img.src}
              alt={img.alt || productName}
              width={800}
              height={800}
              className="w-full h-full object-cover"
              // Pierwsze od razu; kolejne przeglądarka dociąga, gdy zbliżają
              // się do kadru.
              preload={i === 0}
            />
          </div>
        ))}
      </div>
      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-2">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => show(i)}
              aria-label={t("photo", { number: i + 1 })}
              aria-current={active === i}
              style={active === i ? { outline: "1px solid var(--foreground)" } : undefined}
              className={cn(
                "aspect-square bg-[var(--color-ceramic)] overflow-hidden transition-opacity",
                active !== i && "opacity-40 hover:opacity-80"
              )}
            >
              <Image
                src={img.src}
                alt={img.alt || productName}
                width={200}
                height={200}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
