import { redirect } from "next/navigation";
import { verifySession } from "@/lib/auth";
import AdminNav from "@/components/admin/AdminNav";

export default async function AdminProtectedLayout({ children }: { children: React.ReactNode }) {
  const authenticated = await verifySession();
  if (!authenticated) redirect("/admin/login");

  return (
    <div className="min-h-screen bg-sand">
      <AdminNav />
      <main className="mx-auto max-w-5xl px-5 py-10">{children}</main>
    </div>
  );
}
