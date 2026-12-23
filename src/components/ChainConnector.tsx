interface ChainConnectorProps {
  broken: boolean;
  accentColor: string;
}

/**
 * Animated SVG step-connector linking Column 5 (rightmost tile, x≈90%) of Row N
 * down and across to Column 1 (leftmost tile, x≈10%) of Row N+1.
 */
export function ChainConnector({ broken, accentColor }: ChainConnectorProps) {
  return (
    <div className="pointer-events-none relative h-3.5 w-full" aria-hidden="true">
      <svg
        viewBox="0 0 300 18"
        preserveAspectRatio="none"
        className="h-full w-full overflow-visible"
      >
        {broken ? (
          <path
            d="M 270 0 L 270 9 L 30 9 L 30 18"
            fill="none"
            stroke="#F43F5E"
            strokeWidth="2"
            strokeDasharray="5 5"
            strokeLinecap="round"
            opacity="0.72"
          />
        ) : (
          <>
            <path
              d="M 270 0 L 270 9 L 30 9 L 30 18"
              fill="none"
              stroke={accentColor}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-chain-draw"
              opacity="0.88"
            />
            <circle cx="270" cy="2" r="2.6" fill={accentColor} />
            <circle cx="30" cy="16" r="2.6" fill={accentColor} />
          </>
        )}
      </svg>
    </div>
  );
}
