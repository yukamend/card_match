import Link from "next/link";
import { Logo } from "@/components/PageShell";

const links = [
  ["All Cards", "/cards"],
  ["Methodology", "/methodology"],
  ["Disclosure", "/disclosure"],
  ["Report a correction", "/report-correction"],
];

export function Footer() {
  return (
    <footer className="border-t border-line bg-[#e8e3e4]">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-start">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-6 text-muted">
              Clear comparisons for a fast-moving category. Always verify terms with the provider before applying.
            </p>
          </div>
          <nav className="grid gap-3 text-sm font-medium text-muted sm:text-right" aria-label="Footer navigation">
            {links.map(([label, href]) => (
              <Link key={href} href={href} className="transition hover:text-ink">{label}</Link>
            ))}
          </nav>
        </div>
        <div className="mt-10 flex flex-col gap-2 border-t border-line pt-5 text-xs text-muted sm:flex-row sm:justify-between">
          <p>
            © {new Date().getFullYear()} Card Match · made by{" "}
            <a href="https://x.com/bimxbb" target="_blank" rel="noreferrer" className="font-semibold text-ink underline decoration-line underline-offset-4 transition hover:decoration-ink">
              @bimxbb
            </a>
          </p>
          <p>Information only. Not financial advice.</p>
        </div>
      </div>
    </footer>
  );
}
