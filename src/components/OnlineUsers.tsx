import { memo } from 'react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import type { IUser } from '@/lib/collaboration/store';

interface OnlineUsersProps {
  users: IUser[];
  maxVisible?: number;
}

function OnlineUsers({ users, maxVisible = 5 }: OnlineUsersProps) {
  if (users.length === 0) return null;

  const visible = users.slice(0, maxVisible);
  const extra = users.length - maxVisible;

  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex items-center -space-x-2">
        {visible.map((user) => (
          <Tooltip key={user.userId}>
            <TooltipTrigger asChild>
              <div
                className="size-7 rounded-full flex items-center justify-center text-[11px] font-semibold text-white ring-2 ring-background shrink-0 cursor-default transition-transform hover:scale-110 hover:z-10"
                style={{ backgroundColor: user.userColor }}
              >
                {user.userName.charAt(0).toUpperCase()}
              </div>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              <p className="font-medium">{user.userName}</p>
              <p className="text-muted-foreground">在线</p>
            </TooltipContent>
          </Tooltip>
        ))}
        {extra > 0 && (
          <div className="size-7 rounded-full bg-muted flex items-center justify-center text-[10px] font-medium text-muted-foreground ring-2 ring-background shrink-0">
            +{extra}
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}

export default memo(OnlineUsers);
