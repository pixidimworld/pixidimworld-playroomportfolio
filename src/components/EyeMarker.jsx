import { Html } from '@react-three/drei';

const EYE_ANCHOR_POSITION = [-1.45, 1.9, 2.2];
const EYE_LINK_URL = '';

export default function EyeMarker({ onActivate }) {
  const handleClick = (event) => {
    if (!EYE_LINK_URL) {
      event.preventDefault();
    }

    onActivate?.();
  };

  return (
    <Html
      position={EYE_ANCHOR_POSITION}
      center
      distanceFactor={8}
      zIndexRange={[40, 0]}
      wrapperClass="eye-marker-anchor"
    >
      <div className="eye-marker">
        <a
          className="eye-marker__link"
          href={EYE_LINK_URL}
          aria-label="Click me"
          onClick={handleClick}
        >
          <span className="eye-marker__label">Click me</span>
          <svg
            viewBox="0 0 80 52"
            focusable="false"
            aria-hidden="true"
          >
            <path
              d="M4 26C13 10 25 4 40 4s27 6 36 22C67 42 55 48 40 48S13 42 4 26Z"
              fill="#ffffff"
              stroke="#000000"
              strokeWidth="4"
              strokeLinejoin="round"
            />
            <circle
              cx="40"
              cy="26"
              r="11"
              fill="#ad93d3"
              stroke="#000000"
              strokeWidth="3"
            />
            <circle cx="40" cy="26" r="4" fill="#000000" />
            <circle cx="36.5" cy="22.5" r="2.2" fill="#ffffff" />
          </svg>
        </a>
      </div>
    </Html>
  );
}