export default function BrandHeader({ onBack }) {
  return (
    <header className="brand-header" aria-label="PIXIDIMWORLD home">
      {onBack ? (
        <button type="button" onClick={onBack} aria-label="Return to portfolio scene">
          PIXIDIMWORLD
        </button>
      ) : (
        <span>PIXIDIMWORLD</span>
      )}
    </header>
  );
}