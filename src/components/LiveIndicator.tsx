import { memo } from 'react';
import { cn } from '@/lib/utils';

interface LiveIndicatorProps {
  className?: string;
}

function LiveIndicator({ className }: LiveIndicatorProps) {
  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      <span className="relative flex size-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75" />
        <span className="relative inline-flex size-2 rounded-full bg-success" />
      </span>
      <span className="text-[11px] font-medium text-muted-foreground whitespace-nowrap">
        实时同步中
      </span>
    </div>
  );
}

export default memo(LiveIndicator);
