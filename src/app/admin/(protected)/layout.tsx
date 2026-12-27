import { redirect } from "next/navigation";
import { verifySession } from "@/lib/auth";
import AdminFooter from "@/components/admin/AdminFooter";
import AdminNav from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";

export default async function AdminProtectedLayout({ children }: { children: React.ReactNode }) {
  const authenticated = await verifySession();
  if (!authenticated) redirect("/admin/login");

  return (
    <div className="min-h-svh bg-sand lg:flex">
      <AdminNav />
      <div className="min-w-0 flex-1">
        <main className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-12">{children}</main>
        <AdminFooter />
      </div>
    </div>
  );
}
