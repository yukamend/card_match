import Link from "next/link";
import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  href?: string;
  variant?: "primary" | "secondary" | "ghost";
  children: ReactNode;
  showArrow?: boolean;
};

export function Button({
  href,
  variant = "primary",
  children,
  showArrow = false,
  className,
  ...props
}: ButtonProps) {
  const styles = cn(
    "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition duration-200 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0",
    variant === "primary" && "bg-ink text-white shadow-sm hover:-translate-y-0.5 hover:bg-moss hover:shadow-card active:translate-y-0",
    variant === "secondary" && "border border-line bg-white/90 text-ink shadow-[0_1px_1px_rgba(24,25,22,0.02)] hover:border-ink/25 hover:bg-white",
    variant === "ghost" && "text-ink hover:bg-black/5",
    className,
  );

  const content = (
    <>
      {children}
      {showArrow ? <ArrowRight aria-hidden="true" className="h-4 w-4" /> : null}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={styles}>
        {content}
      </Link>
    );
  }

  return (
    <button className={styles} {...props}>
      {content}
    </button>
  );
}

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full border border-line/90 bg-white/75 px-3 py-1 text-xs font-semibold text-ink backdrop-blur-sm", className)}>
      {children}
    </span>
  );
}

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-2xl border border-line bg-white shadow-card", className)} {...props} />;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  align = "left",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
      {eyebrow ? <p className="mb-3 font-accent text-2xl font-semibold text-moss">{eyebrow}</p> : null}
      <h2 className="text-balance text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">{title}</h2>
      {description ? <p className="mt-4 text-base leading-7 text-muted sm:text-lg">{description}</p> : null}
    </div>
  );
}
