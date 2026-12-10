import type { Metadata } from "next";
import { LeadsManager } from "@/components/admin/leads-manager";
import { getCmsServices } from "@/lib/cms";
import { ensureDatabaseReady } from "@/lib/db-bootstrap";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Lead Konsultasi",
};

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage() {
  await ensureDatabaseReady();
  const [leads, services] = await Promise.all([
    prisma.lead.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    }),
    getCmsServices(),
  ]);

  const serializedLeads = leads.map((lead) => ({
    ...lead,
    createdAt: lead.createdAt.toISOString(),
    updatedAt: lead.updatedAt.toISOString(),
  }));

  const serviceOptions = services.map((item) => ({
    slug: item.slug,
    title: item.title,
  }));

  return <LeadsManager initialLeads={serializedLeads} serviceOptions={serviceOptions} />;
}
