import PageHeading from "./PageHeading";

export type TextSection = { title: string; lines: string[] };

export default function TextPage({ title, sections }: { title: string; sections: TextSection[] }) {
  return (
    <div className="pb-28">
      <PageHeading title={title} />
      <div className="mx-auto max-w-3xl space-y-14 px-5">
        {sections.map((s) => (
          <section key={s.title}>
            <h2 className="mb-4 text-3xl md:text-4xl">{s.title}</h2>
            {s.lines.map((line) => (
              <p key={line} className="mb-3 text-lg font-light leading-relaxed">{line}</p>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
