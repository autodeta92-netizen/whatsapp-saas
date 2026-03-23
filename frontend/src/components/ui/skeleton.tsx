import { cn } from '@/lib/utils';

function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('skeleton-shimmer relative overflow-hidden rounded-xl bg-gray-200/90', className)}
      {...props}
    />
  );
}

export { Skeleton };
