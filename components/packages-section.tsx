import { ArrowRight, Check, Clock3 } from "lucide-react";
import { WhatsAppMark } from "@/components/whatsapp-mark";
import {
  buildWhatsAppLink,
  defaultPackageSchemes,
  defaultSiteSettings,
} from "@/lib/default-data";

export interface PackageSchemeView {
  id?: number;
  code: string;
  tag: string;
  title: string;
  badge?: string;
  timeline: string;
  suitableFor: string;
  highlights: readonly string[];
  ctaLabel: string;
  waMessage: string;
  isFeatured?: boolean;
}

interface PackagesSectionProps {
  schemes?: readonly PackageSchemeView[];
  whatsappNumber?: string;
}

export function PackagesSection({
  schemes = defaultPackageSchemes,
  whatsappNumber = defaultSiteSettings.whatsapp_number,
}: PackagesSectionProps) {
  return (
    <section
      className="packages section"
      id="packages"
      aria-labelledby="packages-title"
    >
      <div className="wrap">
        <div className="section-head">
          <div className="section-head-main">
            <p className="packages-eyebrow">
              <span aria-hidden="true" />
              GAMBARAN SKEMA WEBSITE
            </p>
            <h2 id="packages-title">
              Pilih skema website
              <br />
              <span>sesuai target bisnis.</span>
            </h2>
          </div>
          <p className="section-summary">
            Setiap bisnis memiliki prioritas berbeda. Gunakan panduan skema berikut untuk memperkirakan ruang lingkup fitur, sementara estimasi biaya dihitung transparan sesuai kebutuhan riil Anda.
          </p>
        </div>

        <div className="package-grid">
          {schemes.map((scheme) => (
            <article
              key={scheme.id ?? scheme.code}
              className={`package-card${scheme.isFeatured ? " is-featured" : ""}`}
            >
              <div className="package-card-head">
                <div className="package-card-meta">
                  <span className="package-card-tag">{scheme.tag}</span>
                  {scheme.badge ? (
                    <span className="package-card-badge">{scheme.badge}</span>
                  ) : null}
                </div>
                <h3>{scheme.title}</h3>
                <p className="package-card-fit">{scheme.suitableFor}</p>
                <div className="package-card-timeline">
                  <Clock3 size={15} aria-hidden="true" />
                  <span>{scheme.timeline}</span>
                </div>
              </div>

              <div className="package-card-body">
                <p className="package-list-label">Cakupan utama</p>
                <ul className="package-card-list">
                  {scheme.highlights.map((point) => (
                    <li key={point}>
                      <span className="package-check" aria-hidden="true">
                        <Check size={13} strokeWidth={2.6} />
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                className="package-card-cta"
                href={buildWhatsAppLink(whatsappNumber, scheme.waMessage)}
                target="_blank"
                rel="noreferrer"
              >
                <WhatsAppMark className="package-wa-mark" />
                <span>{scheme.ctaLabel}</span>
              </a>
            </article>
          ))}
        </div>

        <div className="packages-note">
          <p>
            Masih menimbang fitur yang diperlukan? Kirim gambaran singkat usaha Anda lewat WhatsApp, tim kami bantu petakan kebutuhan halaman dan estimasi penawarannya secara terbuka.
          </p>
          <a className="packages-note-link" href="#faq">
            <span>Lihat detail pertanyaan biaya &amp; proses</span>
            <ArrowRight size={15} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
