export default function AdminPanelLoading() {
  return (
    <div className="adm-page adm-loading-page" aria-busy="true">
      <div className="adm-loading-banner" role="status" aria-live="polite">
        <span className="adm-loading-dot" aria-hidden="true" />
        <span>Memuat data halaman admin...</span>
      </div>

      <div className="adm-page-head" aria-hidden="true">
        <div className="adm-skel-stack">
          <span className="adm-skel" style={{ width: 112, height: 14 }} />
          <span className="adm-skel" style={{ width: "min(82vw, 280px)", height: 30 }} />
          <span className="adm-skel" style={{ width: "min(88vw, 420px)", height: 18 }} />
        </div>
        <span className="adm-skel" style={{ width: 156, height: 42, borderRadius: 9 }} />
      </div>

      <div className="adm-stats-grid" aria-hidden="true">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div className="adm-stat-card adm-skel-card" key={idx}>
            <span className="adm-skel" style={{ width: "58%", height: 15 }} />
            <span className="adm-skel" style={{ width: "42%", height: 30, marginTop: 12 }} />
            <span className="adm-skel" style={{ width: "76%", height: 13, marginTop: 8 }} />
          </div>
        ))}
      </div>

      <div className="adm-panel adm-skel-panel" aria-hidden="true">
        <span className="adm-skel" style={{ width: 196, height: 20 }} />
        <div className="adm-skel-rows">
          {Array.from({ length: 4 }).map((_, idx) => (
            <span className="adm-skel" style={{ width: "100%", height: 52, borderRadius: 10 }} key={idx} />
          ))}
        </div>
      </div>
    </div>
  );
}
