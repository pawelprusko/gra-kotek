interface DieFaceProps {
  value: number;
  className?: string;
  pipColor?: string;
  bgColor?: string;
  borderColor?: string;
  edgeColor?: string;
}

const PIP_POSITIONS: Record<number, Array<[number, number]>> = {
  1: [[20, 19]],
  2: [
    [11, 10],
    [29, 28],
  ],
  3: [
    [11, 10],
    [20, 19],
    [29, 28],
  ],
  4: [
    [11, 10],
    [29, 10],
    [11, 28],
    [29, 28],
  ],
  5: [
    [11, 10],
    [29, 10],
    [20, 19],
    [11, 28],
    [29, 28],
  ],
  6: [
    [11, 9.5],
    [29, 9.5],
    [11, 19],
    [29, 19],
    [11, 28.5],
    [29, 28.5],
  ],
};

export function DieFace({
  value,
  className = 'w-9 h-9',
  pipColor = '#2B333C',
  bgColor = '#FFFDF7',
  borderColor = '#C9C0AE',
  edgeColor = '#ADA28E',
}: DieFaceProps) {
  const pips = PIP_POSITIONS[value] ?? [];
  return (
    <svg
      viewBox="0 0 40 42"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Subtle 3D wooden bottom edge */}
      <rect
        x="2"
        y="4.5"
        width="36"
        height="35"
        rx="8.5"
        fill={edgeColor}
      />
      {/* Ivory face */}
      <rect
        x="2"
        y="1.5"
        width="36"
        height="35"
        rx="8.5"
        fill={bgColor}
        stroke={borderColor}
        strokeWidth="2.4"
      />
      {pips.map(([cx, cy], idx) => (
        <circle key={idx} cx={cx} cy={cy} r="3.6" fill={pipColor} />
      ))}
    </svg>
  );
}

interface MiniDiceClusterProps {
  count: number;
  value?: number;
  sizeClass?: string;
  pipColor?: string;
  borderColor?: string;
  edgeColor?: string;
  grid2x2?: boolean;
}

export function MiniDiceCluster({
  count,
  value = 3,
  sizeClass = 'w-9 h-9',
  pipColor = '#2B333C',
  borderColor = '#C9C0AE',
  edgeColor = '#ADA28E',
  grid2x2 = false,
}: MiniDiceClusterProps) {
  if (grid2x2 && count === 4) {
    return (
      <div className="grid grid-cols-2 gap-1" aria-hidden="true">
        {Array.from({ length: 4 }).map((_, i) => (
          <DieFace
            key={i}
            value={value}
            className={sizeClass}
            pipColor={pipColor}
            borderColor={borderColor}
            edgeColor={edgeColor}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-1" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <DieFace
          key={i}
          value={value}
          className={sizeClass}
          pipColor={pipColor}
          borderColor={borderColor}
          edgeColor={edgeColor}
        />
      ))}
    </div>
  );
}
