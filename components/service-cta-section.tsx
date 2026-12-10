import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { WhatsAppMark } from "@/components/whatsapp-mark";
import { buildWhatsAppLink, defaultSiteSettings } from "@/lib/default-data";

interface ServiceCtaSectionProps {
  serviceTitle: string;
  slug: string;
  whatsappNumber?: string;
  ctaPrimaryLabel?: string;
}

export function ServiceCtaSection({
  serviceTitle,
  slug,
  whatsappNumber = defaultSiteSettings.whatsapp_number,
  ctaPrimaryLabel = defaultSiteSettings.cta_primary_label,
}: ServiceCtaSectionProps) {
  const lowerTitle = serviceTitle.toLowerCase();
  const waMessage = `Halo JCPWebSolutions, saya ingin konsultasi mengenai layanan ${serviceTitle}.`;
  const waHref = buildWhatsAppLink(whatsappNumber, waMessage);
  const fadeId = `serviceCtaGridFade-${slug}`;
  const maskId = `serviceCtaGridMask-${slug}`;
  const patternId = `serviceCtaGridPattern-${slug}`;

  return (
    <section
      className="service-cta-section"
      id="service-cta"
      aria-labelledby="service-cta-title"
    >
      <div className="wrap">
        <div className="service-cta-card">
          <svg
            className="service-cta-orbit"
            viewBox="0 0 900 320"
            preserveAspectRatio="xMaxYMid slice"
            aria-hidden="true"
          >
            <defs>
              <pattern id={patternId} width="40" height="40" patternUnits="userSpaceOnUse">
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke="#ffffff"
                  strokeOpacity="0.11"
                  strokeWidth="1"
                />
              </pattern>
              <radialGradient id={fadeId} cx="84%" cy="50%" r="58%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
              </radialGradient>
              <mask id={maskId}>
                <rect width="900" height="320" fill={`url(#${fadeId})`} />
              </mask>
            </defs>
            <g mask={`url(#${maskId})`}>
              <rect width="900" height="320" fill={`url(#${patternId})`} />
              <rect
                x="640"
                y="80"
                width="160"
                height="160"
                rx="8"
                fill="none"
                stroke="#ffffff"
                strokeOpacity="0.16"
                strokeWidth="1.2"
                strokeDasharray="4 6"
              />
              <circle cx="640" cy="80" r="3.5" fill="#ffe30f" fillOpacity="0.6" />
              <circle cx="800" cy="160" r="3.5" fill="#ffe30f" fillOpacity="0.5" />
              <circle cx="680" cy="240" r="3" fill="#ffe30f" fillOpacity="0.4" />
            </g>
          </svg>

          <div className="service-cta-copy">
            <p className="service-cta-eyebrow">
              <span aria-hidden="true" />
              KONSULTASI LAYANAN
            </p>
            <h2 id="service-cta-title">
              Siap bangun {lowerTitle} <span>untuk bisnis Anda?</span>
            </h2>
            <p className="service-cta-lead">
              Ceritakan tujuan dan fitur yang dibutuhkan. Tim kami bantu menyusun rancangan halaman dan estimasi pengerjaan yang jelas.
            </p>
          </div>

          <div className="service-cta-actions">
            <a className="service-cta-primary" href={waHref} target="_blank" rel="noreferrer">
              <WhatsAppMark className="whatsapp-mark" />
              <span>{ctaPrimaryLabel}</span>
            </a>
            <Link className="service-cta-secondary" href="/#services">
              <span>Lihat layanan lain</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
