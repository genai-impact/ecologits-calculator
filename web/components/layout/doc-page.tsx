import type { ReactNode } from "react";

type DocSection = { id: string; label: string };

/** Reading layout for static pages: section index and one reading column. */
export function DocPage({
  title,
  intro,
  sections,
  children,
}: {
  title: string;
  intro: ReactNode;
  sections: DocSection[];
  children: ReactNode;
}) {
  return (
    <div className="mx-auto grid max-w-[1040px] gap-x-12 gap-y-6 lg:grid-cols-[200px_minmax(0,1fr)]">
      <nav
        aria-label="On this page"
        className="hidden self-start lg:sticky lg:top-6 lg:block"
      >
        <p className="text-xs font-semibold text-muted-foreground">On this page</p>
        <ul className="mt-2 grid gap-0.5 border-l border-line text-sm">
          {sections.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="-ml-px block border-l border-transparent py-1 pl-3 text-muted-foreground no-underline transition-colors hover:border-ink hover:text-ink"
              >
                {section.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <article className="min-w-0 max-w-[70ch] pb-8">
        <header className="border-b border-line pb-6">
          <h1 className="text-balance text-[clamp(1.75rem,3vw,2.25rem)] font-extrabold leading-tight tracking-[-0.02em] text-ink">
            {title}
          </h1>
          <div className="mt-3 text-[1.0625rem] leading-relaxed text-muted-foreground">
            {intro}
          </div>
        </header>
        <div className="doc-body">{children}</div>
      </article>
    </div>
  );
}

/** A titled section of a DocPage. */
export function DocSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="scroll-mt-6 pt-9">
      <h2 id={id} className="text-xl font-bold tracking-[-0.01em] text-ink">
        {title}
      </h2>
      <div className="mt-3 space-y-3 leading-relaxed text-muted-foreground">
        {children}
      </div>
    </section>
  );
}

/** A formula set as a sourced figure. */
export function Formula({
  children,
  caption,
}: {
  children: ReactNode;
  caption?: ReactNode;
}) {
  return (
    <figure className="my-4 rounded-xl border border-line bg-surface">
      <div className="tabular space-y-2 overflow-x-auto px-5 py-4 text-center text-[1.0625rem] text-ink">
        {children}
      </div>
      {caption && (
        <figcaption className="border-t border-line px-5 py-2 text-xs text-muted-foreground">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
