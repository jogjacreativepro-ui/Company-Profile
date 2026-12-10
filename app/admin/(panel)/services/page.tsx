import type { Metadata } from "next";
import { ServicesManager } from "@/components/admin/services-manager";
import { getCmsServices } from "@/lib/cms";

export const metadata: Metadata = {
  title: "Layanan & Referensi",
};

export const dynamic = "force-dynamic";

export default async function AdminServicesPage() {
  const services = await getCmsServices();
  return <ServicesManager initialServices={services} />;
}
