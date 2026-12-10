import {
  ArrowDown,
  Check,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
} from "lucide-react";
import { FAQ } from "@/components/faq";
import { AdvantagesSection } from "@/components/advantages-section";
import { ConsultationForm } from "@/components/consultation-form";
import { Mercury } from "@/components/mercury";
import { PackagesSection } from "@/components/packages-section";
import { ProcessWorkflow } from "@/components/process-workflow";
import { ProjectCarousel } from "@/components/project-carousel";
import { ScrollTransitions } from "@/components/scroll-transitions";
import { ServiceMarquee } from "@/components/service-marquee";
import { ShimmerImage } from "@/components/shimmer-image";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { ServicesGrid } from "@/components/services-grid";
import { WhatsAppMark } from "@/components/whatsapp-mark";
import {
  getCmsFaqs,
  getCmsHomeProjects,
  getCmsPackages,
  getCmsServices,
  getSiteSettings,
} from "@/lib/cms";
import { buildWhatsAppLink } from "@/lib/default-data";

export const dynamic = "force-dynamic";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");

const organizationSchema = siteUrl
  ? JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "PT Jogja Creative Production",
    alternateName: "JCPWebSolutions — Jasa Pembuatan Website",
    url: siteUrl,
    logo: `${siteUrl}/logo.png`,
  }).replace(/</g, "\\u003c")
  : null;

export default async function HomePage() {
  const [cmsServices, cmsHomeProjects, cmsPackages, cmsFaqs, settings] = await Promise.all([
    getCmsServices(),
    getCmsHomeProjects(),
    getCmsPackages(),
    getCmsFaqs(),
    getSiteSettings(),
  ]);

  const navServiceItems = cmsServices.map(({ slug, title }) => ({ slug, title }));
  const waHref = buildWhatsAppLink(settings.whatsapp_number);

  return (
    <>
      <div id="home" className="scroll-top-anchor" aria-hidden="true" />
      <a className="skip-link" href="#main">Lewati ke konten</a>
      <SiteNav whatsappNumber={settings.whatsapp_number} serviceItems={navServiceItems} />
      <ScrollTransitions />
      {organizationSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: organizationSchema }} />}
      <main id="main">
        <section className="hero wrap" aria-labelledby="hero-title">
          <Mercury className="hero-gradient" />
          <div className="hero-copy">
            <h1 id="hero-title">Website Bisnis Anda<br /><span>Lebih Berkembang</span></h1>
            <p className="hero-lede">JCPWebSolutions merancang company profile, landing page, toko online, dan aplikasi web yang sesuai dengan tujuan bisnis Anda.</p>
            <ul className="hero-assurance" aria-label="Keunggulan layanan">
              <li>
                <span className="hero-assurance-icon" aria-hidden="true"><Check size={13} strokeWidth={2.75} /></span>
                <span>Desain sesuai bisnis</span>
              </li>
              <li>
                <span className="hero-assurance-icon" aria-hidden="true"><Check size={13} strokeWidth={2.75} /></span>
                <span>Responsif di semua perangkat</span>
              </li>
              <li>
                <span className="hero-assurance-icon" aria-hidden="true"><Check size={13} strokeWidth={2.75} /></span>
                <span>Dari desain hingga siap tayang</span>
              </li>
            </ul>
            <div className="hero-actions">
              <a className="hero-cta-primary" href="#projects">
                <span>Lihat contoh website</span>
                <ArrowDown size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        <section className="services section" id="services" aria-labelledby="services-title">
          <div className="wrap">
            <div className="section-head">
              <div className="section-head-main"><p className="services-eyebrow"><span aria-hidden="true" />PILIH JENIS WEBSITE</p><h2 id="services-title">Jasa pembuatan website<br /><span>untuk kebutuhan Anda.</span></h2></div>
              <p className="section-summary">Pilih kartu untuk melihat fitur dan cakupan layanan yang paling sesuai dengan kebutuhan bisnis Anda.</p>
            </div>
            <ServicesGrid services={cmsServices} />
          </div>
        </section>

        <ServiceMarquee />

        <AdvantagesSection />

        <ProcessWorkflow />

        <section className="projects section" id="projects" aria-labelledby="projects-title">
          <div className="projects-surface">
            <div className="wrap">
              <div className="section-head">
                <div className="section-head-main"><p className="projects-eyebrow"><span aria-hidden="true" />REFERENSI WEBSITE</p><h2 id="projects-title">Lihat inspirasi website<br /><span>untuk bisnis Anda.</span></h2></div>
                <p className="section-summary">Contoh situs nyata ini menunjukkan berbagai arah desain. Struktur, fitur, dan tampilannya dapat menjadi inspirasi yang disesuaikan dengan kebutuhan bisnis Anda.</p>
              </div>
            </div>
            <ProjectCarousel>
              {cmsHomeProjects.map((project) => (
                <a
                  key={project.id}
                  className="project-card"
                  href={project.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Kunjungi situs ${project.title}`}
                >
                  <div
                    className="project-art project-art-reference"
                    role="img"
                    aria-label={`Pratinjau ${project.title}`}
                  >
                    {project.imageUrl ? (
                      <ShimmerImage
                        src={project.imageUrl}
                        alt=""
                        ariaHidden
                        width={1470}
                        height={720}
                        sizes="(max-width: 640px) 88vw, (max-width: 1024px) 46vw, 360px"
                      />
                    ) : null}
                    <span className="concept-label">{project.badgeLabel}</span>
                  </div>
                  <div className="project-info">
                    <div>
                      <span className="project-category">{project.category}</span>
                      <h3>{project.title}</h3>
                      <p>{project.description}</p>
                      <span className="text-link">
                        Kunjungi website <Globe size={15} />
                      </span>
                    </div>
                    <span className="project-arrow">
                      <ExternalLink size={18} />
                    </span>
                  </div>
                </a>
              ))}
            </ProjectCarousel>
          </div>
        </section>

        <PackagesSection schemes={cmsPackages} whatsappNumber={settings.whatsapp_number} />

        <section className="faq-section section" id="faq" aria-labelledby="faq-title">
          <div className="wrap faq-layout">
            <div className="faq-intro">
              <p className="faq-eyebrow"><span aria-hidden="true" />PERTANYAAN UMUM</p>
              <h2 id="faq-title">Pertanyaan,<br /><span>terjawab.</span></h2>
              <p className="faq-lead">Masih ada hal yang ingin ditanyakan tentang proses, waktu pengerjaan, atau kebutuhan website Anda? Tim kami siap membantu membahasnya.</p>
              <a className="faq-cta" href="#contact">
                <WhatsAppMark className="faq-whatsapp-mark" />
                <span>Tanyakan langsung</span>
              </a>
            </div>
            <FAQ items={cmsFaqs} />
          </div>
        </section>

        <section className="contact section" id="contact" aria-labelledby="contact-title">
          <div className="contact-surface">
            <div className="wrap">
              <div className="contact-card">
                <svg
                  className="contact-orbit-art"
                  viewBox="0 0 1200 600"
                  preserveAspectRatio="xMaxYMid slice"
                  aria-hidden="true"
                >
                  <defs>
                    <pattern id="contactGridPattern" width="48" height="48" patternUnits="userSpaceOnUse">
                      <path
                        d="M 48 0 L 0 0 0 48"
                        fill="none"
                        stroke="#ffffff"
                        strokeOpacity="0.09"
                        strokeWidth="1"
                      />
                    </pattern>
                    <radialGradient id="contactGridFade" cx="74%" cy="50%" r="62%">
                      <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
                      <stop offset="70%" stopColor="#ffffff" stopOpacity="0.65" />
                      <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                    </radialGradient>
                    <mask id="contactGridMask">
                      <rect width="1200" height="600" fill="url(#contactGridFade)" />
                    </mask>
                  </defs>
                  <g mask="url(#contactGridMask)">
                    <rect width="1200" height="600" fill="url(#contactGridPattern)" />
                    <rect
                      x="768"
                      y="96"
                      width="288"
                      height="240"
                      rx="10"
                      fill="none"
                      stroke="#9ec0ff"
                      strokeOpacity="0.16"
                      strokeWidth="1.2"
                      strokeDasharray="5 7"
                    />
                    <rect
                      x="672"
                      y="240"
                      width="240"
                      height="192"
                      rx="10"
                      fill="none"
                      stroke="#ffffff"
                      strokeOpacity="0.11"
                      strokeWidth="1.2"
                    />
                    <circle cx="768" cy="96" r="4" fill="#ffe30f" fillOpacity="0.55" />
                    <circle cx="1056" cy="240" r="4" fill="#7cb3ff" fillOpacity="0.5" />
                    <circle cx="672" cy="432" r="4" fill="#ffe30f" fillOpacity="0.45" />
                    <circle cx="912" cy="336" r="3.5" fill="#ffe30f" fillOpacity="0.4" />
                  </g>
                </svg>
                <div className="contact-intro">
                  <p className="contact-eyebrow"><span aria-hidden="true" />HUBUNGI KAMI</p>
                  <h2 id="contact-title">{settings.contact_heading}</h2>
                  <p className="contact-lead">{settings.contact_lead}</p>
                  <div className="contact-actions">
                    <a className="button contact-cta" href={waHref} target="_blank" rel="noreferrer">
                      <WhatsAppMark className="whatsapp-mark" />
                      <span>{settings.cta_primary_label}</span>
                    </a>
                    <ConsultationForm services={navServiceItems} />
                  </div>
                  <div className="contact-channels" aria-label="Saluran kontak langsung">
                    <a className="contact-channel" href={waHref} target="_blank" rel="noreferrer">
                      <span className="contact-channel-icon" aria-hidden="true"><WhatsAppMark className="whatsapp-mark" /></span>
                      <span className="contact-channel-copy">
                        <span className="contact-channel-label">WhatsApp</span>
                        <span className="contact-channel-value">{settings.whatsapp_display}</span>
                      </span>
                    </a>
                    <a className="contact-channel" href={`mailto:${settings.email}`}>
                      <span className="contact-channel-icon" aria-hidden="true"><Mail size={18} /></span>
                      <span className="contact-channel-copy">
                        <span className="contact-channel-label">Email</span>
                        <span className="contact-channel-value">{settings.email}</span>
                      </span>
                    </a>
                  </div>
                </div>
                <div className="contact-details-panel">
                  <div className="contact-map-wrap">
                    <div className="contact-map-heading">
                      <div className="contact-map-heading-copy">
                        <span className="contact-map-eyebrow">LOKASI STUDIO</span>
                        <h3>{settings.studio_name}</h3>
                        <p><MapPin size={14} aria-hidden="true" /> {settings.address}</p>
                      </div>
                      <a className="contact-map-link" href={settings.maps_url} target="_blank" rel="noreferrer">
                        Buka peta
                      </a>
                    </div>
                    <div className="contact-map-frame">
                      <iframe
                        className="contact-map"
                        title={`Peta lokasi ${settings.studio_name}`}
                        src="https://maps.google.com/maps?q=-7.7304157%2C110.3609453&z=16&output=embed"
                        width={600}
                        height={360}
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        allowFullScreen
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter settings={settings} serviceItems={navServiceItems} />
    </>
  );
}

