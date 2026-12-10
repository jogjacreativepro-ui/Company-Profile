import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowDown, BookOpen, ChevronRight, Layers } from "lucide-react";
import { FloatingWhatsApp } from "@/components/floating-whatsapp";
import { ScrollTransitions } from "@/components/scroll-transitions";
import { ServiceCtaSection } from "@/components/service-cta-section";
import { ServiceReferenceGrid } from "@/components/service-reference-grid";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { getCmsServiceBySlug, getCmsServices, getSiteSettings } from "@/lib/cms";
import { getServiceIcon } from "@/lib/service-icons";

export const dynamic = "force-dynamic";

type ServicePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = await getCmsServiceBySlug(slug);

  if (!service) return {};

  return {
    title: `${service.title} | JCPWebSolutions`,
    description: service.pageDescription,
    alternates: { canonical: `/layanan/${service.slug}` },
  };
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { slug } = await params;
  const [cmsServices, settings] = await Promise.all([
    getCmsServices(),
    getSiteSettings(),
  ]);

  const serviceIndex = cmsServices.findIndex((item) => item.slug === slug);
  const service = serviceIndex >= 0 ? cmsServices[serviceIndex] : null;

  if (!service) notFound();

  const serviceNumber = String(serviceIndex + 1).padStart(2, "0");
  const ServiceIcon = getServiceIcon(service.slug);
  const titlePrefix = service.title.startsWith("Landing Page ") ? "Landing Page" : "Website";
  const titleAccent = service.title.startsWith(titlePrefix)
    ? service.title.slice(titlePrefix.length).trim()
    : "";
  const isCustom = service.slug === "website-custom";
  const refCount = service.references.length;
  const navServiceItems = cmsServices.map(({ slug: s, title }) => ({ slug: s, title }));

  return (
    <>
      <a className="skip-link" href="#main">Lewati ke konten</a>
      <SiteNav
        homePage={false}
        whatsappNumber={settings.whatsapp_number}
        serviceItems={navServiceItems}
      />
      <ScrollTransitions />
      <main className="service-detail-main" id="main">
        <section className="service-detail-intro" aria-labelledby="service-title">
          <span className="service-intro-watermark service-intro-watermark-num" aria-hidden="true">
            {serviceNumber}
          </span>
          <span className="service-intro-watermark service-intro-watermark-right" aria-hidden="true">
            <ServiceIcon size={320} strokeWidth={1.1} />
          </span>
          <div className="wrap">
            <nav className="service-breadcrumb" aria-label="Jejak navigasi">
              <a href="/">Beranda</a>
              <ChevronRight size={14} aria-hidden="true" />
              <a href="/#services">Semua layanan</a>
              <ChevronRight size={14} aria-hidden="true" />
              <span aria-current="page">{service.title}</span>
            </nav>

            <div className="service-detail-header">
              <div className="service-detail-hero-copy">
                <p className="service-badge service-badge-dark">
                  <span aria-hidden="true" />
                  LAYANAN {serviceNumber} · JCPWEBSOLUTIONS
                </p>
                <h1 id="service-title">
                  {titleAccent ? (
                    <>
                      <span>{titlePrefix}</span>{" "}
                      <span className="service-detail-title-accent">{titleAccent}</span>
                    </>
                  ) : (
                    <span>{service.title}</span>
                  )}
                </h1>
                <p className="service-detail-lead">{service.description}</p>
                <div className="service-detail-actions">
                  <a className="service-btn-primary" href="#service-references">
                    <span>
                      {isCustom ? `Lihat ${refCount} proyek` : `Lihat ${refCount} referensi`}
                    </span>
                    <ArrowDown size={16} aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="service-about-section" aria-labelledby="service-about-title">
          <div className="wrap">
            <div className="service-detail-panel">
              <div className="service-detail-about">
                <p className="service-badge service-badge-light">
                  <span aria-hidden="true" />
                  TENTANG LAYANAN
                </p>
                <h2 className="service-detail-question" id="service-about-title">
                  {titleAccent ? (
                    <>
                      <span>Apa itu {titlePrefix}</span>{" "}
                      <span className="service-detail-question-accent">{titleAccent}?</span>
                    </>
                  ) : (
                    <span>Apa itu {service.title}?</span>
                  )}
                </h2>
              </div>
              <div className="service-detail-description">
                {service.detailParagraphs.map((paragraph, index) => {
                  const isFirst = index === 0;
                  return (
                    <article
                      className={`service-about-card${isFirst ? " is-primary" : ""}`}
                      key={`${index}-${paragraph.slice(0, 24)}`}
                    >
                      <span className="service-about-card-num" aria-hidden="true">
                        0{index + 1}
                      </span>
                      <div className="service-about-card-head">
                        <span className="service-about-card-icon" aria-hidden="true">
                          {isFirst ? (
                            <BookOpen size={18} strokeWidth={2.1} />
                          ) : (
                            <Layers size={18} strokeWidth={2.1} />
                          )}
                        </span>
                        <span className="service-about-card-label">
                          {isFirst ? "GAMBARAN UMUM" : "ISI & PENDEKATAN"}
                        </span>
                      </div>
                      <p>{paragraph}</p>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section
          className="service-reference-section"
          id="service-references"
          aria-labelledby="service-references-title"
        >
          <div className="service-reference-surface">
            <span className="service-reference-glow" aria-hidden="true" />
            <div className="wrap">
              <div className="service-reference-heading">
                {isCustom ? (
                  <>
                    <div>
                      <p className="service-badge service-badge-dark">
                        <span aria-hidden="true" />
                        PORTOFOLIO PROYEK JCPWEBSOLUTIONS
                      </p>
                      <h2 id="service-references-title">
                        Pilihan proyek
                        <br />
                        <span>untuk {service.title.toLowerCase()}.</span>
                      </h2>
                    </div>
                    <p>
                      Contoh website custom yang telah dirancang dan dikembangkan langsung oleh tim JCPWebSolutions sesuai kebutuhan masing-masing klien.
                    </p>
                  </>
                ) : (
                  <>
                    <div>
                      <p className="service-badge service-badge-dark">
                        <span aria-hidden="true" />
                        INSPIRASI DARI SITUS PUBLIK
                      </p>
                      <h2 id="service-references-title">
                        Pilihan referensi
                        <br />
                        <span>untuk {service.title.toLowerCase()}.</span>
                      </h2>
                    </div>
                    <p>
                      Contoh berikut menunjukkan pendekatan yang bisa dipelajari dan disesuaikan. Situs-situs ini bukan proyek JCPWebSolutions.
                    </p>
                  </>
                )}
              </div>

              <ServiceReferenceGrid
                references={service.references}
                serviceTitle={service.title}
                badgePrefix={isCustom ? "Proyek JCPWebSolutions" : "Website Referensi"}
              />
            </div>
          </div>
        </section>

        <ServiceCtaSection
          serviceTitle={service.title}
          slug={service.slug}
          whatsappNumber={settings.whatsapp_number}
          ctaPrimaryLabel={settings.cta_primary_label}
        />
      </main>
      <SiteFooter
        homePage={false}
        settings={settings}
        serviceItems={navServiceItems}
      />
      <FloatingWhatsApp
        whatsappNumber={settings.whatsapp_number}
        serviceTitle={service.title}
      />
    </>
  );
}
