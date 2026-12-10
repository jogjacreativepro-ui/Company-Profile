import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="not-found-shell" id="main">
      <div className="not-found-card">
        <div className="not-found-brand">
          <Image
            src="/logo.png"
            alt=""
            width={48}
            height={30}
            loading="eager"
            fetchPriority="high"
          />
          <span>
            <strong>JCP</strong>WebSolutions
          </span>
        </div>

        <p className="not-found-code">KODE 404 · HALAMAN TIDAK DITEMUKAN</p>
        <h1>Alamat halaman yang Anda tuju tidak tersedia.</h1>
        <p className="not-found-desc">
          Tautan mungkin sudah berubah atau terjadi salah ketik pada alamat URL. Silakan kembali ke halaman beranda atau telusuri daftar layanan kami.
        </p>

        <div className="not-found-actions">
          <Link href="/" className="not-found-btn-primary">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </Link>
          <Link href="/#services" className="not-found-btn-secondary">
            <span>Lihat Daftar Layanan</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
