import type { Metadata } from "next";
import { PackagesFaqManager } from "@/components/admin/packages-faq-manager";
import { getCmsFaqs, getCmsPackages } from "@/lib/cms";

export const metadata: Metadata = {
  title: "Skema & FAQ",
};

export const dynamic = "force-dynamic";

export default async function AdminPackagesPage() {
  const [packages, faqs] = await Promise.all([getCmsPackages(), getCmsFaqs()]);
  return <PackagesFaqManager initialPackages={packages} initialFaqs={faqs} />;
}
