import { motion } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeading({
  eyebrow, title, subtitle, className, align = "left", light = false, action,
}: {
  eyebrow?: string; title: string; subtitle?: string; className?: string; align?: "left" | "center"; light?: boolean; action?: ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-4 md:flex-row md:items-end md:justify-between", align === "center" && "md:flex-col md:items-center text-center", className)}>
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow && (
          <p className={cn("mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em]", light ? "text-emerald-300" : "text-herbal")}>
            <span className={cn("h-px w-6", light ? "bg-emerald-300" : "bg-herbal")} />
            {eyebrow}
          </p>
        )}
        <h2 className={cn("text-3xl font-extrabold sm:text-4xl", light ? "text-white" : "text-navy")}>{title}</h2>
        {subtitle && <p className={cn("mt-3 text-base leading-relaxed", light ? "text-slate-300" : "text-slate-600")}>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function PageHero({ eyebrow, title, subtitle, image, children }: { eyebrow: string; title: string; subtitle?: string; image?: string; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-navy">
      {image && <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" loading="eager" />}
      <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/95 to-navy/60" />
      <div className="absolute -right-24 -top-24 size-80 rounded-full bg-brand-bright/25 blur-3xl" />
      <div className="absolute -bottom-32 left-1/3 size-80 rounded-full bg-herbal-bright/20 blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em] text-emerald-300" data-testid="page-hero-eyebrow">{eyebrow}</p>
        <h1 className="max-w-3xl text-3xl font-extrabold text-white sm:text-5xl" data-testid="page-hero-title">{title}</h1>
        {subtitle && <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}
