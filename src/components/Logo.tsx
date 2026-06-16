interface Props {
  height?: number;
  white?: boolean;
}

// SVG approximation of "la cápsula" logo — replace src/assets/la-capsula.svg with the real file when available
export default function Logo({ height = 32, white = false }: Props) {
  const blue = '#1560FF';
  const fill = white ? '#ffffff' : blue;

  return (
    <svg
      height={height}
      viewBox="0 0 160 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{ display: 'block' }}
    >
      {/* "la" — lighter weight */}
      <text
        x="0"
        y="27"
        fontFamily="'Inter', -apple-system, sans-serif"
        fontWeight="400"
        fontSize="22"
        fill={fill}
        letterSpacing="-0.5"
      >
        la
      </text>
      {/* "cápsula" — bold */}
      <text
        x="30"
        y="27"
        fontFamily="'Inter', -apple-system, sans-serif"
        fontWeight="700"
        fontSize="22"
        fill={fill}
        letterSpacing="-0.5"
      >
        cápsula
      </text>
    </svg>
  );
}
