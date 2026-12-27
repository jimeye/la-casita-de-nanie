import type { LocalizedText } from "@/lib/data-types";
import { Field } from "./ui";

const names = { fr: "français", en: "anglais", es: "espagnol" };

export default function LocalizedField({
  label,
  value,
  onChange,
  rows,
}: {
  label: string;
  value: LocalizedText;
  onChange: (v: LocalizedText) => void;
  rows?: number;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {(["fr", "en", "es"] as const).map((l) => {
        const props = {
          className: "field",
          value: value[l],
          onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange({ ...value, [l]: e.target.value }),
        };
        return (
          <Field key={l} label={`${label} (${names[l]})`}>
            {rows ? <textarea rows={rows} {...props} /> : <input {...props} />}
          </Field>
        );
      })}
    </div>
  );
}
