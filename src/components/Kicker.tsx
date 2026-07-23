export default function Kicker({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <p
      className={`text-xs uppercase tracking-[0.25em] mb-4 ${
        light ? "text-gold" : "text-terracotta"
      }`}
    >
      {children}
    </p>
  );
}
