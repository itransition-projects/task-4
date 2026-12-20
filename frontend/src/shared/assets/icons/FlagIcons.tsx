interface FlagProps {
  className?: string;
}

const US_STRIPES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const US_STAR_ROWS = [
  { y: 3.4, xs: [3.6, 8.2, 12.8, 17.4, 22] },
  { y: 7.0, xs: [5.9, 10.5, 15.1, 19.7] },
  { y: 10.6, xs: [3.6, 8.2, 12.8, 17.4, 22] },
  { y: 14.2, xs: [5.9, 10.5, 15.1, 19.7] },
  { y: 17.8, xs: [3.6, 8.2, 12.8, 17.4, 22] },
];

export function UsFlagSvg({ className }: FlagProps) {
  const stripeHeight = 40 / 13;

  return (
    <svg
      viewBox="0 0 60 40"
      className={className}
      role="img"
      aria-label="United States flag"
    >

      {US_STRIPES.map((i) => (
        <rect
          key={i}
          x="0"
          y={i * stripeHeight}
          width="60"
          height={stripeHeight + 0.15}
          fill={i % 2 === 0 ? '#d22730' : '#f8fafc'}
        />
      ))}

      <rect x="0" y="0" width="25.6" height={stripeHeight * 7} fill="#0a3161" />

      <g fill="#ffffff">
        {US_STAR_ROWS.map((row) =>
          row.xs.map((cx) => (
            <circle key={`${row.y}-${cx}`} cx={cx} cy={row.y} r="1.05" />
          )),
        )}
      </g>

      <rect
        x="0.5"
        y="0.5"
        width="59"
        height="39"
        rx="2"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.22"
      />
    </svg>
  );
}

export function RuFlagSvg({ className }: FlagProps) {
  return (
    <svg
      viewBox="0 0 60 40"
      className={className}
      role="img"
      aria-label="Russian flag"
    >

      <rect x="0" y="0" width="60" height="13.5" fill="#f8fafc" />
      <rect x="0" y="13.3" width="60" height="13.5" fill="#0039a6" />
      <rect x="0" y="26.6" width="60" height="13.4" fill="#d52b1e" />

      <rect
        x="0.5"
        y="0.5"
        width="59"
        height="39"
        rx="2"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.25"
      />
    </svg>
  );
}
