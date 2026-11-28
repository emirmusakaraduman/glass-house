import Image from "next/image";
import Link from "next/link";
import { cx } from "../ui";
import { LogoMark } from "./LogoMark";

// The full logo: GH emblem plus the "GLASS HOUSE" wordmark (GLASS 700, HOUSE 300, uppercase,
// 0.2em tracking) in the heading font. On the dark theme the emblem is a crystal-glass picture with champagne
// edges (public/brand/glasshouse-mark-gold.png, transparent background); on the light theme it is the solid
// navy vector mark, because gold light would vanish on ivory.

const SIZES = {
  sm: { mark: 28, text: "text-[12px]", gap: "gap-2" },
  md: { mark: 46, text: "text-[13px] sm:text-[15px]", gap: "gap-2.5" },
  lg: { mark: 56, text: "text-[22px]", gap: "gap-3.5" },
} as const;

export type LogoSize = keyof typeof SIZES;

/** Emblem plus wordmark, or the emblem alone with `markOnly`. With `href` it is a link (named "GlassHouse home"). */
export function Logo({
  size = "md",
  markOnly = false,
  href,
  onClick,
  className,
}: {
  size?: LogoSize;
  markOnly?: boolean;
  href?: string;
  onClick?: () => void;
  className?: string;
}) {
  const s = SIZES[size];
  const body = (
    <>
      <Image src="/brand/glasshouse-mark-gold.png" alt="" width={s.mark} height={Math.round(s.mark / 1.557)} className="logo-dark-only shrink-0" style={{ width: s.mark, height: "auto" }} priority />
      <span className="logo-light-only shrink-0">
        <LogoMark size={s.mark} />
      </span>
      {markOnly ? null : (
        <span
          aria-hidden
          className={cx("whitespace-nowrap uppercase leading-none tracking-[0.2em] text-ink", s.text)}
          style={{ fontFamily: "var(--font-display), ui-sans-serif, system-ui, sans-serif" }}
        >
          <span className="font-bold">Glass</span>
          <span className="ml-[0.3em] font-light">House</span>
        </span>
      )}
    </>
  );
  const cls = cx("flex shrink-0 items-center", s.gap, className);
  if (href) {
    return (
      <Link href={href} onClick={onClick} aria-label="GlassHouse home" className={cx(cls, "rounded-lg")}>
        {body}
      </Link>
    );
  }
  return (
    <span role="img" aria-label="GlassHouse" className={cls}>
      {body}
    </span>
  );
}
