import type { Metadata } from "next";
import { ProjectsManager } from "@/components/admin/projects-manager";
import { getCmsHomeProjects } from "@/lib/cms";

export const metadata: Metadata = {
  title: "Proyek Beranda",
};

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  const projects = await getCmsHomeProjects();
  return <ProjectsManager initialProjects={projects} />;
}
