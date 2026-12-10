import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdminSession } from "@/lib/admin-session";
import { ensureDatabaseReady } from "@/lib/db-bootstrap";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  const session = await requireAdminSession();
  await ensureDatabaseReady();
  const newLeadCount = await prisma.lead.count({ where: { status: "NEW" } });

  return (
    <AdminShell username={session.username} newLeadCount={newLeadCount}>
      {children}
    </AdminShell>
  );
}
