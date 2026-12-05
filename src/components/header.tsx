import Link from "next/link";
import { Search } from "lucide-react";
import { siteConfig } from "@/lib/site-config";
import { AnnouncementRotator } from "@/components/announcement-rotator";
import { SantaFlyover } from "@/components/santa-flyover";
import type { AnnouncementMessage } from "@/types/site-content";
import { AccountButton, CartButton, FavoritesButton, MenuButton } from "@/components/store/header-actions";

export function AnnouncementBar({ messages }: { messages: AnnouncementMessage[] }) {
  return (
    <div className="relative overflow-hidden bg-announcement px-4 py-2 text-center text-xs font-semibold text-announcement-foreground sm:text-sm">
      {siteConfig.santaFlyover.enabled && <SantaFlyover {...siteConfig.santaFlyover} />}
      <div className="relative">
        <AnnouncementRotator messages={messages} />
      </div>
    </div>
  );
}

function SearchForm({ id, className = "" }: { id: string; className?: string }) {
  return (
    <form action="/productos" role="search" className={`relative ${className}`}>
      <label htmlFor={id} className="sr-only">
        Buscar productos
      </label>
      <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-foreground" />
      <input
        id={id}
        name="q"
        type="search"
        maxLength={100}
        placeholder="Buscar productos..."
        className="min-h-11 w-full rounded-lg border border-foreground bg-surface pl-12 pr-4 text-base text-foreground placeholder:text-muted focus:border-primary focus:bg-card"
      />
    </form>
  );
}

export function Header() {
  return (
    <header className="border-b border-border bg-card/95 backdrop-blur">
      <div className="container-shell flex h-16 items-center gap-1 md:gap-6">
        <div className="flex items-center gap-1">
          <MenuButton />
          {/* Placeholder del logo: reemplázalo por la imagen oficial de la marca. */}
          <Link href="/" className="flex min-h-11 items-center pl-1 font-sans text-2xl tracking-[-0.03em]" aria-label={`${[siteConfig.name, siteConfig.logoSuffix].filter(Boolean).join(" ")}, inicio`}>
            <span className="whitespace-nowrap">
              <span className="font-extrabold text-foreground">{siteConfig.name.toUpperCase()}</span>
              {siteConfig.logoSuffix && <span className="ml-1.5 text-base font-bold text-accent sm:text-lg">{siteConfig.logoSuffix}</span>}
              <span className="font-extrabold text-primary">.</span>
            </span>
          </Link>
        </div>
        <SearchForm id="search-desktop" className="mx-auto hidden w-full max-w-xl md:block" />
        <div className="ml-auto flex items-center md:ml-0">
          <AccountButton />
          <FavoritesButton />
          <CartButton />
        </div>
      </div>
      <div className="container-shell pb-3 md:hidden">
        <SearchForm id="search-mobile" />
      </div>
    </header>
  );
}
