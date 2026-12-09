import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { DashboardShell } from "./dashboard-shell";
import { getUnreadCount } from "@/app/actions/notification-actions";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const reqHeaders = await headers();
  const session = await auth.api.getSession({
    headers: reqHeaders,
  });

  if (!session) {
    redirect("/login");
  }

  if ((session.user as any).isActive === false) {
    redirect("/login?error=deactivated");
  }

  const role = (session.user as any).role || "leader";
  const pathname = reqHeaders.get("x-pathname") || "";

  // Strict route authorization check for GA and Purchasing roles
  if ((role === "ga" || role === "purchasing") && pathname) {
    const isAllowed =
      pathname.startsWith("/penyerahan-barang") ||
      pathname.startsWith("/riwayat-permintaan") ||
      pathname.startsWith("/profil") ||
      pathname.startsWith("/notifikasi");

    if (!isAllowed && pathname !== "/penyerahan-barang") {
      redirect("/penyerahan-barang");
    }
  }

  if (role === "admin" && pathname) {
    const allowedPaths = [
      "/buat-permintaan",
      "/riwayat-permintaan",
      "/stok",
      "/stok-keluar",
      "/kartu-stok",
      "/notifikasi",
      "/profil",
    ];
    const isAllowed = allowedPaths.some(
      (path) => pathname === path || pathname.startsWith(`${path}/`)
    );

    if (!isAllowed) {
      redirect("/buat-permintaan");
    }
  }

  const unreadCount = await getUnreadCount();

  return (
    <DashboardShell
      user={{
        name: session.user.name,
        email: session.user.email,
        nik: (session.user as any).nik || (session.user as any).username || session.user.email,
        role: role,
      }}
      unreadCount={unreadCount}
    >
      {children}
    </DashboardShell>
  );
}
