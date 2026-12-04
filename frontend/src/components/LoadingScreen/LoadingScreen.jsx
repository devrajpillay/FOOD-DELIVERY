export default function LoadingScreen() {
  return (
    <div className="kitchen-loader" role="status">
      <div className="loader-plate" aria-hidden="true"><span /></div>
      <div className="loader-wordmark" aria-hidden="true">hiccups<span>.</span></div>
      <p>Getting the kitchen ready…</p>
      <div className="loader-track" aria-hidden="true"><span /></div>
    </div>
  );
}

export function MenuLoading() {
  return (
    <div className="menu-loading" role="status">
      <p>Loading the menu…</p>
      <div className="dish-grid" aria-hidden="true">
        {[1, 2, 3, 4].map((card) => (
          <div className="dish-card menu-skeleton" key={card}>
            <div className="dish-photo" />
            <div className="dish-details"><span /><span /><span /></div>
          </div>
        ))}
      </div>
    </div>
  );
}
