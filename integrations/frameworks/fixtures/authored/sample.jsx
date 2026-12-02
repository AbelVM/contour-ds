// Authored React/JSX source. `className` is a static string, so the validator
// checks its class tokens against the shipped CSS/contract (R34-138).
export function RouteCard({ route, trips }) {
  return (
    <div className="c-card">
      <div className="c-card__body">
        <p className="c-prose">{route}</p>
        <button className="c-btn c-btn--secondary" type="button">
          Export GeoJSON
        </button>
        <span className="c-badge">{trips}</span>
      </div>
    </div>
  );
}