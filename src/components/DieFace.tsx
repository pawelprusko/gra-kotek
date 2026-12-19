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
  className = 'w-9 h-9',
  pipColor = '#2B333C',
  bgColor = '#FFFDF9',
  borderColor = '#CFC7B8',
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
        rx="8.5"
        fill={bgColor}
        stroke={borderColor}
        strokeWidth="2.5"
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
  grid2x2?: boolean;
}

export function MiniDiceCluster({
  count,
  value = 3,
  sizeClass = 'w-9 h-9 sm:w-10 sm:h-10',
  pipColor = '#2B333C',
  borderColor = '#CFC7B8',
  grid2x2 = false,
}: MiniDiceClusterProps) {
  if (grid2x2 && count === 4) {
    return (
      <div className="grid grid-cols-2 gap-1.5" aria-hidden="true">
        {Array.from({ length: 4 }).map((_, i) => (
          <DieFace
            key={i}
            value={value}
            className={sizeClass}
            pipColor={pipColor}
            borderColor={borderColor}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-1.5" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <DieFace
          key={i}
          value={value}
          className={sizeClass}
          pipColor={pipColor}
          borderColor={borderColor}
        />
      ))}
    </div>
  );
}
