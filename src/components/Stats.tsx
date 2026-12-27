export default function Stats({ items }: { items: { value: string | number; label: string }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[18px] border border-(--line) bg-(--line) md:auto-cols-fr md:grid-flow-col md:grid-cols-none">
      {items.map((it) => (
        <div key={it.label} className="flex flex-col-reverse items-center justify-end bg-(--bg) px-3 py-6 transition-colors duration-600 text-center max-md:last:odd:col-span-2">
          <dt className="text-sm md:text-base">{it.label}</dt>
          <dd className="text-3xl font-light md:text-4xl">{it.value}</dd>
        </div>
      ))}
    </dl>
  );
}
