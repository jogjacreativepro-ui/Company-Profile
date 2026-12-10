import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AdminLoginForm } from "@/components/admin/login-form";
import { getAdminSession } from "@/lib/admin-session";

export const metadata: Metadata = {
  title: "Login Admin | JCPWebSolutions",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

interface LoginPageProps {
  searchParams: Promise<{ next?: string }>;
}

const adminModules = [
  {
    code: "01",
    title: "Lead Konsultasi",
    desc: "Catat calon klien, pantau status prospek, dan tindak lanjuti ke WhatsApp.",
  },
  {
    code: "02",
    title: "Proyek & Layanan",
    desc: "Kelola 6 halaman layanan beserta koleksi situs rujukan di beranda.",
  },
  {
    code: "03",
    title: "Pertanyaan Umum (FAQ)",
    desc: "Perbarui daftar tanya jawab yang tampil di halaman beranda.",
  },
  {
    code: "04",
    title: "Pengaturan Studio",
    desc: "Atur nomor WhatsApp, surel, jam operasional, dan alamat studio.",
  },
] as const;

export default async function AdminLoginPage({ searchParams }: LoginPageProps) {
  const session = await getAdminSession();
  if (session) {
    redirect("/admin");
  }

  const params = await searchParams;
  const nextPath =
    typeof params.next === "string" &&
    params.next.startsWith("/admin") &&
    params.next !== "/admin/login"
      ? params.next
      : undefined;

  return (
    <div className="adm-login-layout">
      <aside className="adm-login-showcase" aria-label="Informasi ruang kendali admin">
        <div className="adm-login-showcase-top">
          <Link href="/" className="adm-login-brand-dark">
            <Image
              src="/logo.png"
              alt=""
              width={50}
              height={32}
              loading="eager"
              fetchPriority="high"
            />
            <span className="adm-login-wordmark">
              <strong>JCP</strong>WebSolutions
            </span>
          </Link>
          <span className="adm-login-unit">PT Jogja Creative Production</span>
        </div>

        <div className="adm-login-showcase-body">
          <div className="adm-login-interlock" aria-hidden="true" />
          <p className="adm-login-showcase-title">
            Ruang kendali konten situs &amp; catatan konsultasi calon klien.
          </p>
          <p className="adm-login-showcase-lead">
            Seluruh pembaruan yang disimpan melalui panel ini langsung diterapkan ke halaman publik JCPWebSolutions.
          </p>

          <dl className="adm-login-modules" aria-label="Modul pengelolaan situs">
            {adminModules.map((mod) => (
              <div className="adm-login-module" key={mod.code}>
                <dt>
                  <span className="adm-login-module-code">{mod.code}</span>
                  <span>{mod.title}</span>
                </dt>
                <dd>{mod.desc}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="adm-login-showcase-foot">
          <Link href="/" className="adm-login-public-link">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Kembali ke situs publik</span>
          </Link>
          <span className="adm-login-location">Yogyakarta, Indonesia</span>
        </div>
      </aside>

      <main className="adm-login-main" id="main">
        <div className="adm-login-box">
          <div className="adm-login-mobile-brand">
            <Image
              src="/logo.png"
              alt=""
              width={44}
              height={28}
              loading="eager"
              fetchPriority="high"
            />
            <span>
              <strong>JCP</strong>WebSolutions
            </span>
          </div>

          <div className="adm-login-head">
            <div className="adm-login-kicker-row">
              <span className="adm-login-interlock-sm" aria-hidden="true" />
              <span className="adm-login-kicker">AUTENTIKASI PENGURUS</span>
            </div>
            <h1>Masuk ke Panel Admin</h1>
            <p className="adm-login-desc">
              Masukkan kredensial administrator untuk mengakses pengelolaan konten dan data konsultasi.
            </p>
            {nextPath ? (
              <p className="adm-login-redirect-note">
                Setelah masuk, Anda akan diarahkan ke <code>{nextPath}</code>.
              </p>
            ) : null}
          </div>

          <AdminLoginForm nextPath={nextPath} />

          <div className="adm-login-foot">
            <p className="adm-login-security-note">
              Akses terbatas khusus tim internal PT Jogja Creative Production.
            </p>
            <Link href="/" className="adm-back-link adm-login-mobile-back">
              <ArrowLeft size={15} aria-hidden="true" />
              <span>Kembali ke situs publik</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
