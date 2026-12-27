import { whatsappUrl } from "@/lib/todo";

export default function WhatsAppButton({ phone, label, small = false }: { phone: string; label: string; small?: boolean }) {
  return (
    <a
      href={whatsappUrl(phone)}
      target="_blank"
      rel="noopener"
      className={`inline-flex items-center justify-center rounded-full bg-whatsapp font-semibold text-black transition-opacity hover:opacity-85 ${
        small ? "px-4 py-2 text-sm" : "w-full px-6 py-4"
      }`}
    >
      {label}
    </a>
  );
}
