import type { Metadata } from "next";
import { FaqManager } from "@/components/admin/faq-manager";
import { getCmsFaqs } from "@/lib/cms";

export const metadata: Metadata = {
  title: "FAQ",
};

export const dynamic = "force-dynamic";

export default async function AdminFaqsPage() {
  const faqs = await getCmsFaqs();
  return <FaqManager initialFaqs={faqs} />;
}
