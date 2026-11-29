import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cn("size-10", className)} aria-hidden="true">
      <defs>
        <linearGradient id="kms-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0284C7" />
          <stop offset="1" stopColor="#16A34A" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="44" height="44" rx="13" fill="url(#kms-g)" />
      <path d="M20 12h8v8h8v8h-8v8h-8v-8h-8v-8h8z" fill="#fff" />
      <path d="M31 31c4-1 6-4 6.5-8-4 .5-6.8 2.6-7.6 6.1" fill="#DCFCE7" opacity=".95" />
    </svg>
  );
}

export function Logo({ light = false, className }: { light?: boolean; className?: string }) {
  return (
    <Link to="/" className={cn("flex items-center gap-2.5 shrink-0", className)} data-testid="site-logo-link">
      <LogoMark />
      <span className="leading-none">
        <span className={cn("block font-heading text-[17px] font-extrabold tracking-tight", light ? "text-white" : "text-navy")}>
          Kumar Medical Store
        </span>
        <span className={cn("mt-1 hidden text-[10.5px] font-semibold uppercase tracking-[0.18em] min-[420px]:block", light ? "text-sky-300" : "text-herbal")}>
          Pharmacy · Unnao · Est. 40+ yrs
        </span>
      </span>
    </Link>
  );
}
