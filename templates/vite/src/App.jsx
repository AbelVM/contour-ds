export default function App() {
  return (
    <main className="container" style={{ paddingBlock: "var(--space-xl)" }}>
      <h1 className="c-section-head__title">Contour · Vite starter</h1>
      <p className="muted">A minimal React app wired to Contour.</p>
      {/* Demo placeholder: wire your routing engine here. */}
      <button className="c-btn c-btn--primary" data-demo="true" title="Demo placeholder — wire your routing engine here" style={{ marginBlockStart: "var(--space-cluster)" }}>
        Compute route
      </button>
      <div className="c-kpi" style={{ marginBlockStart: "var(--space-cluster)" }}>
        <div className="c-kpi__label">Routes matched</div>
        <div className="c-kpi__value">42</div>
      </div>
    </main>
  );
}
