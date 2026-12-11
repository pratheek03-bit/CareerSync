import { ActivityBarPoint } from '../../types';

interface ActivityBarChartProps {
  points: ActivityBarPoint[];
}

export function ActivityBarChart({ points }: ActivityBarChartProps) {
  return (
    <div className="grid grid-cols-7 gap-gutter-sm items-end h-32 pt-gutter-md">
      {points.map((point) => {
        const barColor =
          point.highlight === 'primary'
            ? 'bg-light-primary dark:bg-electric-lime'
            : point.highlight === 'violet'
              ? 'bg-light-violet dark:bg-hyper-violet'
              : 'bg-light-elevated dark:bg-bento-elevated';

        return (
          <div key={point.day} className="flex flex-col items-center gap-1 h-full justify-end">
            <div
              className={`w-full rounded-lg transition-all duration-surface-enter ${barColor}`}
              style={{ height: `${point.percentage}%` }}
              title={`${point.day}: ${point.percentage}%`}
            />
            <span className="font-label text-label-md text-light-muted dark:text-text-muted">
              {point.day}
            </span>
          </div>
        );
      })}
    </div>
  );
}
