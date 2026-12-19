interface DieFaceProps {
  value: number;
  className?: string;
  pipColor?: string;
  bgColor?: string;
  borderColor?: string;
}

const PIP_POSITIONS: Record<number, Array<[number, number]>> = {
  1: [[20, 20]],
  2: [
    [11, 11],
    [29, 29],
  ],
  3: [
    [11, 11],
    [20, 20],
    [29, 29],
  ],
  4: [
    [11, 11],
    [29, 11],
    [11, 29],
    [29, 29],
  ],
  5: [
    [11, 11],
    [29, 11],
    [20, 20],
    [11, 29],
    [29, 29],
  ],
  6: [
    [11, 10],
    [29, 10],
    [11, 20],
    [29, 20],
    [11, 30],
    [29, 30],
  ],
};

export function DieFace({
  value,
  className = 'w-8 h-8',
  pipColor = '#3A2E35',
  bgColor = '#FFFFFF',
  borderColor = '#E7D8DE',
}: DieFaceProps) {
  const pips = PIP_POSITIONS[value] ?? [];
  return (
    <svg
      viewBox="0 0 40 40"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        rx="9"
        fill={bgColor}
        stroke={borderColor}
        strokeWidth="2.4"
      />
      {pips.map(([cx, cy], idx) => (
        <circle key={idx} cx={cx} cy={cy} r="3.4" fill={pipColor} />
      ))}
    </svg>
  );
}

interface MiniDiceClusterProps {
  count: number;
  value?: number;
  accent: string;
  border: string;
  sizeClass?: string;
}

export function MiniDiceCluster({
  count,
  value = 3,
  accent,
  border,
  sizeClass = 'w-7 h-7 sm:w-8 sm:h-8',
}: MiniDiceClusterProps) {
  return (
    <div className="flex items-center justify-center gap-1" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <DieFace
          key={i}
          value={value}
          className={sizeClass}
          pipColor={accent}
          borderColor={border}
        />
      ))}
    </div>
  );
}
