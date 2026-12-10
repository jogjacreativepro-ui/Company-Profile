import type { Metadata } from "next";
import { SettingsManager } from "@/components/admin/settings-manager";
import { getSiteSettings } from "@/lib/cms";

export const metadata: Metadata = {
  title: "Pengaturan Bisnis",
};

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();
  return <SettingsManager initialSettings={settings} />;
}
