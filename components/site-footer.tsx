import Image from "next/image";
import { ArrowUp, Mail, MapPin } from "lucide-react";
import { WhatsAppMark } from "@/components/whatsapp-mark";
import {
  buildWhatsAppLink,
  defaultSiteSettings,
  type SiteSettingsMap,
} from "@/lib/default-data";

const navigationLinks = [
  ["Beranda", "home"],
  ["Layanan", "services"],
  ["Proses pembuatan", "process"],
  ["Referensi website", "projects"],
  ["Pertanyaan umum", "faq"],
  ["Kontak", "contact"],
] as const;

const defaultServiceLinks = [
  { title: "Company profile", slug: "website-company-profile" },
  { title: "Landing page promosi", slug: "landing-page-promosi" },
  { title: "Toko online", slug: "toko-online" },
  { title: "Booking & reservasi", slug: "booking-reservasi" },
  { title: "Website portofolio", slug: "website-portofolio" },
  { title: "Website custom", slug: "website-custom" },
] as const;

export function SiteFooter({
  homePage = true,
  settings = defaultSiteSettings,
  serviceItems = defaultServiceLinks,
}: {
  homePage?: boolean;
  settings?: SiteSettingsMap;
  serviceItems?: readonly { slug: string; title: string }[];
}) {
  const sectionHref = (section: string) => (homePage ? `#${section}` : `/#${section}`);
  const waHref = buildWhatsAppLink(settings.whatsapp_number);

  return (
    <footer className={`footer${homePage ? " footer-home" : ""}`}>
      <div className="wrap">
        <div className="footer-main">
          <div className="footer-brand">
            <a className="brand" href={sectionHref("home")} aria-label="Beranda JCPWebSolutions">
              <Image className="brand-logo" src="/logo.png" alt="" width={112} height={70} />
              <span className="footer-wordmark"><strong>JCP</strong>WebSolutions</span>
            </a>
            <p className="footer-tagline">
              Website untuk kebutuhan dan tujuan bisnis Anda, dirancang bersama tim {settings.studio_name} di {settings.address}.
            </p>
            <a className="footer-location-link" href={settings.maps_url} target="_blank" rel="noreferrer">
              <MapPin size={15} aria-hidden="true" />
              <span>{settings.address}</span>
            </a>
          </div>
          <div className="footer-col">
            <span className="footer-heading" id="footer-nav-heading">
              NAVIGASI
            </span>
            <nav className="footer-nav" aria-labelledby="footer-nav-heading">
              {navigationLinks.map(([label, section]) => (
                <a href={sectionHref(section)} key={section}>{label}</a>
              ))}
            </nav>
          </div>
          <div className="footer-col">
            <span className="footer-heading" id="footer-services-heading">
              JENIS WEBSITE
            </span>
            <nav className="footer-nav" aria-labelledby="footer-services-heading">
              {serviceItems.map((item) => (
                <a href={`/layanan/${item.slug}`} key={item.slug}>{item.title}</a>
              ))}
            </nav>
          </div>
          <div className="footer-locale">
            <span className="footer-heading">
              HUBUNGI KAMI
            </span>
            <p className="footer-locale-lead">
              Diskusikan kebutuhan website Anda bersama tim kami. {settings.office_hours}
            </p>
            <div className="footer-contact-list">
              <a className="footer-contact-link" href={waHref} target="_blank" rel="noreferrer">
                <span className="footer-contact-icon" aria-hidden="true">
                  <WhatsAppMark className="whatsapp-mark" />
                </span>
                <span className="footer-contact-copy">
                  <span className="footer-contact-label">WhatsApp</span>
                  <span className="footer-contact-value">{settings.whatsapp_display}</span>
                </span>
              </a>
              <a className="footer-contact-link" href={`mailto:${settings.email}`}>
                <span className="footer-contact-icon" aria-hidden="true">
                  <Mail size={16} />
                </span>
                <span className="footer-contact-copy">
                  <span className="footer-contact-label">Email</span>
                  <span className="footer-contact-value">{settings.email}</span>
                </span>
              </a>
            </div>
          </div>
        </div>
        <a className="footer-signoff" href={sectionHref("home")} aria-label="Beranda JCPWebSolutions">
          <Image className="footer-signoff-logo" src="/logo.png" alt="" width={112} height={70} />
          <span className="footer-signoff-wordmark"><strong>JCP</strong>WebSolutions</span>
        </a>
        <div className="footer-bottom">
          <span className="footer-meta">JCPWebSolutions · {settings.studio_name}, {settings.address}</span>
          <a className="footer-top-link" href={sectionHref("home")}>
            <span>Kembali ke atas</span>
            <ArrowUp size={15} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
