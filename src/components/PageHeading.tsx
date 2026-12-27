/** Titre des pages intérieures : filet vertical, grand titre centré, introduction. */
export default function PageHeading({ title, intro, children }: { title: string; intro?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center px-5 pb-16 text-center md:pb-24">
      <span className="mb-8 block h-32 w-px bg-ink/30 md:h-44" aria-hidden="true" />
      {children}
      <h1 className="title-lg max-w-full break-words lowercase">{title}</h1>
      {intro && <p className="mt-6 max-w-xl text-lg font-light leading-relaxed">{intro}</p>}
    </div>
  );
}
