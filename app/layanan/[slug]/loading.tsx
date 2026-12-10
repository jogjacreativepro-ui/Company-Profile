export default function ServiceDetailLoading() {
  return (
    <main className="jcp-route-loading" id="main" aria-busy="true">
      <div className="jcp-skel-service-hero">
        <div className="wrap jcp-skel-service-hero-inner">
          <div className="jcp-skel-breadcrumb" aria-hidden="true">
            <span className="jcp-skel-block jcp-skel-dark" style={{ width: 64, height: 18 }} />
            <span className="jcp-skel-block jcp-skel-dark" style={{ width: 96, height: 18 }} />
            <span className="jcp-skel-block jcp-skel-dark" style={{ width: 140, height: 18 }} />
          </div>

          <div className="jcp-skel-hero-body">
            <p className="jcp-loading-pill" role="status" aria-live="polite">
              <span className="jcp-loading-dot" aria-hidden="true" />
              <span>Memuat rincian layanan &amp; referensi website...</span>
            </p>
            <div className="jcp-skel-stack" aria-hidden="true">
              <span className="jcp-skel-block jcp-skel-dark jcp-skel-service-h1" />
              <span className="jcp-skel-block jcp-skel-dark jcp-skel-lede" />
              <span className="jcp-skel-block jcp-skel-accent" style={{ width: 196, height: 48, marginTop: 8 }} />
            </div>
          </div>
        </div>
      </div>

      <section className="jcp-skel-section jcp-skel-section-white" aria-hidden="true">
        <div className="wrap">
          <div className="jcp-skel-center-head">
            <span className="jcp-skel-block jcp-skel-light" style={{ width: 148, height: 24 }} />
            <span className="jcp-skel-block jcp-skel-light" style={{ width: "min(100%, 380px)", height: 38 }} />
          </div>

          <div className="jcp-skel-cards-2">
            <div className="jcp-skel-card jcp-skel-card-navy">
              <span className="jcp-skel-block jcp-skel-dark" style={{ width: 140, height: 26 }} />
              <span className="jcp-skel-block jcp-skel-dark" style={{ width: "100%", height: 84 }} />
            </div>
            <div className="jcp-skel-card">
              <span className="jcp-skel-block jcp-skel-light" style={{ width: 140, height: 26 }} />
              <span className="jcp-skel-block jcp-skel-light" style={{ width: "100%", height: 84 }} />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
