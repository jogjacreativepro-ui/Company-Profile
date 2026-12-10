export default function HomeLoading() {
  return (
    <main className="jcp-route-loading" id="main" aria-busy="true">
      <div className="jcp-skel-hero">
        <div className="wrap jcp-skel-nav" aria-hidden="true">
          <span className="jcp-skel-block jcp-skel-dark" style={{ width: 148, height: 36 }} />
          <div className="jcp-skel-nav-links">
            <span className="jcp-skel-block jcp-skel-dark" style={{ width: 72, height: 28 }} />
            <span className="jcp-skel-block jcp-skel-dark" style={{ width: 84, height: 28 }} />
            <span className="jcp-skel-block jcp-skel-dark" style={{ width: 96, height: 28 }} />
            <span className="jcp-skel-block jcp-skel-accent" style={{ width: 152, height: 38 }} />
          </div>
        </div>

        <div className="wrap jcp-skel-hero-body">
          <p className="jcp-loading-pill" role="status" aria-live="polite">
            <span className="jcp-loading-dot" aria-hidden="true" />
            <span>Memuat halaman beranda JCPWebSolutions...</span>
          </p>
          <div className="jcp-skel-stack" aria-hidden="true">
            <span className="jcp-skel-block jcp-skel-dark jcp-skel-h1" />
            <span className="jcp-skel-block jcp-skel-dark jcp-skel-h1-sub" />
            <span className="jcp-skel-block jcp-skel-dark jcp-skel-lede" />
            <div className="jcp-skel-chips">
              <span className="jcp-skel-block jcp-skel-dark" style={{ width: 168, height: 36 }} />
              <span className="jcp-skel-block jcp-skel-dark" style={{ width: 204, height: 36 }} />
              <span className="jcp-skel-block jcp-skel-dark" style={{ width: 186, height: 36 }} />
            </div>
            <span className="jcp-skel-block jcp-skel-accent" style={{ width: 212, height: 50, marginTop: 10 }} />
          </div>
        </div>
      </div>

      <section className="jcp-skel-section" aria-hidden="true">
        <div className="wrap">
          <div className="jcp-skel-section-head">
            <div className="jcp-skel-stack-left">
              <span className="jcp-skel-block jcp-skel-light" style={{ width: 140, height: 24 }} />
              <span className="jcp-skel-block jcp-skel-light" style={{ width: "min(100%, 420px)", height: 42 }} />
            </div>
            <span className="jcp-skel-block jcp-skel-light" style={{ width: "min(100%, 300px)", height: 44 }} />
          </div>

          <div className="jcp-skel-cards-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div className="jcp-skel-card" key={idx}>
                <span className="jcp-skel-block jcp-skel-light" style={{ width: 38, height: 24 }} />
                <span className="jcp-skel-block jcp-skel-light" style={{ width: "72%", height: 24 }} />
                <span className="jcp-skel-block jcp-skel-light" style={{ width: "100%", height: 52 }} />
                <span className="jcp-skel-block jcp-skel-light" style={{ width: "86%", height: 16 }} />
                <span className="jcp-skel-block jcp-skel-light" style={{ width: "78%", height: 16 }} />
                <span className="jcp-skel-block jcp-skel-light" style={{ width: "100%", height: 42, marginTop: "auto" }} />
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
