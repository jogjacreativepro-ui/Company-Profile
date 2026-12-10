import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  FolderKanban,
  HelpCircle,
  Inbox,
  Layers,
  Settings,
} from "lucide-react";
import { ensureDatabaseReady } from "@/lib/db-bootstrap";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Dashboard",
};

export const dynamic = "force-dynamic";

const STATUS_LABELS: Record<string, string> = {
  NEW: "Baru",
  CONTACTED: "Dihubungi",
  DEAL: "Deal",
  CANCELLED: "Batal",
};

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default async function AdminDashboardPage() {
  await ensureDatabaseReady();

  const [
    totalLeads,
    newLeads,
    dealLeads,
    totalHomeProjects,
    totalServices,
    totalReferences,
    totalPackages,
    totalFaqs,
    recentLeads,
  ] = await Promise.all([
    prisma.lead.count(),
    prisma.lead.count({ where: { status: "NEW" } }),
    prisma.lead.count({ where: { status: "DEAL" } }),
    prisma.homeProject.count(),
    prisma.service.count(),
    prisma.serviceReference.count(),
    prisma.packageScheme.count(),
    prisma.faqItem.count(),
    prisma.lead.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 5,
    }),
  ]);

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <p className="adm-kicker">RINGKASAN</p>
          <h1>Dashboard Admin</h1>
          <p className="adm-subtitle">
            Pantau calon klien yang masuk dan kelola konten publik JCPWebSolutions dari satu tempat.
          </p>
        </div>
        <div className="adm-page-actions">
          <Link href="/admin/leads" className="adm-btn adm-btn-primary">
            <Inbox size={16} aria-hidden="true" />
            <span>Buka Lead Konsultasi</span>
          </Link>
        </div>
      </div>

      <section className="adm-stats-grid" aria-label="Statistik ringkas">
        <article className="adm-stat-card is-highlight">
          <div className="adm-stat-head">
            <span>Lead Baru</span>
            <Inbox size={18} aria-hidden="true" />
          </div>
          <p className="adm-stat-value">{newLeads}</p>
          <p className="adm-stat-note">Dari total {totalLeads} pesan konsultasi tercatat</p>
        </article>

        <article className="adm-stat-card">
          <div className="adm-stat-head">
            <span>Status Deal</span>
            <CheckCircle2 size={18} aria-hidden="true" />
          </div>
          <p className="adm-stat-value">{dealLeads}</p>
          <p className="adm-stat-note">Calon klien yang sudah disepakati</p>
        </article>

        <article className="adm-stat-card">
          <div className="adm-stat-head">
            <span>Proyek &amp; Referensi</span>
            <Briefcase size={18} aria-hidden="true" />
          </div>
          <p className="adm-stat-value">
            {totalHomeProjects} <span className="adm-stat-sub">/ {totalReferences} referensi</span>
          </p>
          <p className="adm-stat-note">
            {totalHomeProjects} proyek beranda &amp; {totalServices} jenis layanan aktif
          </p>
        </article>

        <article className="adm-stat-card">
          <div className="adm-stat-head">
            <span>Skema &amp; FAQ</span>
            <Layers size={18} aria-hidden="true" />
          </div>
          <p className="adm-stat-value">
            {totalPackages} <span className="adm-stat-sub">/ {totalFaqs} FAQ</span>
          </p>
          <p className="adm-stat-note">Tampil di bagian skema website dan tanya jawab</p>
        </article>
      </section>

      <div className="adm-dashboard-grid">
        <section className="adm-panel" aria-labelledby="recent-leads-heading">
          <div className="adm-panel-head">
            <div>
              <h2 id="recent-leads-heading">Lead Konsultasi Terbaru</h2>
              <p>Pesan dari formulir kontak beranda atau catatan manual tim.</p>
            </div>
            <Link href="/admin/leads" className="adm-inline-link">
              <span>Lihat semua</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>

          {recentLeads.length === 0 ? (
            <div className="adm-empty">
              <Inbox size={26} aria-hidden="true" />
              <h3>Belum ada lead masuk</h3>
              <p>
                Pesan dari formulir konsultasi di bagian Kontak beranda akan muncul di sini otomatis. Anda juga bisa mencatat calon klien manual.
              </p>
              <Link href="/admin/leads" className="adm-btn adm-btn-secondary">
                Catat lead manual
              </Link>
            </div>
          ) : (
            <div className="adm-table-wrap">
              <table className="adm-table">
                <thead>
                  <tr>
                    <th>Nama</th>
                    <th>WhatsApp</th>
                    <th>Status</th>
                    <th>Waktu</th>
                  </tr>
                </thead>
                <tbody>
                  {recentLeads.map((lead) => (
                    <tr key={lead.id}>
                      <td>
                        <div className="adm-cell-strong">{lead.name}</div>
                        <div className="adm-cell-muted">{lead.message.slice(0, 72)}{lead.message.length > 72 ? "..." : ""}</div>
                      </td>
                      <td className="adm-tabular">{lead.whatsapp}</td>
                      <td>
                        <span className={`adm-status is-${lead.status.toLowerCase()}`}>
                          {STATUS_LABELS[lead.status] ?? lead.status}
                        </span>
                      </td>
                      <td className="adm-cell-muted adm-nowrap">{formatDate(lead.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="adm-panel" aria-labelledby="quick-links-heading">
          <div className="adm-panel-head">
            <div>
              <h2 id="quick-links-heading">Akses Cepat Konten</h2>
              <p>Pilih modul yang ingin diperbarui tanpa edit kode.</p>
            </div>
          </div>

          <div className="adm-quick-list">
            <Link href="/admin/projects" className="adm-quick-item">
              <span className="adm-quick-icon" aria-hidden="true">
                <FolderKanban size={18} />
              </span>
              <span className="adm-quick-copy">
                <strong>Proyek Carousel Beranda</strong>
                <span>Tambah, edit, atau atur urutan {totalHomeProjects} contoh website di halaman utama.</span>
              </span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>

            <Link href="/admin/services" className="adm-quick-item">
              <span className="adm-quick-icon" aria-hidden="true">
                <Briefcase size={18} />
              </span>
              <span className="adm-quick-copy">
                <strong>Layanan &amp; Referensi Detail</strong>
                <span>Edit 6 jenis layanan, deskripsi, dan daftar referensi/portofolio beserta gambar.</span>
              </span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>

            <Link href="/admin/packages" className="adm-quick-item">
              <span className="adm-quick-icon" aria-hidden="true">
                <HelpCircle size={18} />
              </span>
              <span className="adm-quick-copy">
                <strong>Skema Website &amp; FAQ</strong>
                <span>Atur rincian skema pengerjaan, estimasi waktu, dan pertanyaan umum.</span>
              </span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>

            <Link href="/admin/settings" className="adm-quick-item">
              <span className="adm-quick-icon" aria-hidden="true">
                <Settings size={18} />
              </span>
              <span className="adm-quick-copy">
                <strong>Pengaturan Kontak &amp; Bisnis</strong>
                <span>Perbarui nomor WhatsApp tujuan, email, alamat studio, dan teks CTA.</span>
              </span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
