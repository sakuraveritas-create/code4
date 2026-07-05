import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Bell, Calendar, Users, Box, PlayCircle, Search, MessageCircle, BarChart3 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCollab } from '@/components/CollaborationProvider';
import OnlineUsers from '@/components/OnlineUsers';
import LiveIndicator from '@/components/LiveIndicator';
import ActivityLogPanel from '@/components/ActivityLogPanel';

const NAV_ITEMS = [
  { path: '/', label: '营销时间轴', icon: Calendar },
  { path: '/influencers', label: '红人管理', icon: Users },
  { path: '/products', label: '产品中心', icon: Box },
  { path: '/videos', label: '视频管理', icon: PlayCircle },
  { path: '/seo', label: 'SEO 优化', icon: Search },
  { path: '/community', label: '私域社群', icon: MessageCircle },
  { path: '/analytics', label: '数据看板', icon: BarChart3 },
] as const;

export default function Header() {
  const { onlineUsers, activityLog, resetAll } = useCollab();
  const [logOpen, setLogOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full bg-background/95 backdrop-blur-md border-b border-border/40">
      <div className="max-w-[1600px] mx-auto px-4 md:px-6 flex h-14 items-center justify-between">
        {/* Logo */}
        <NavLink
          to="/"
          end
          className="flex items-center gap-2 shrink-0 text-foreground font-semibold text-[15px] tracking-tight hover:text-primary transition-colors"
        >
          <div className="size-7 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
            <Calendar className="size-3.5" />
          </div>
          <span className="hidden sm:inline">指挥中心</span>
        </NavLink>

        {/* Center Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) =>
                cn(
                  'relative px-3 py-2 text-[13px] font-medium transition-all rounded-md',
                  isActive
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                )
              }
            >
              {({ isActive }) => (
                <>
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-3 right-3 h-[2px] bg-primary rounded-full" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Live indicator */}
          <LiveIndicator className="hidden sm:flex" />

          {/* Online users */}
          <div className="hidden sm:flex">
            <OnlineUsers users={onlineUsers} />
          </div>

          {/* Separator */}
          <div className="hidden sm:block w-px h-5 bg-border/50" />

          {/* Activity Log / Bell */}
          <button
            type="button"
            onClick={() => setLogOpen((prev) => !prev)}
            className={cn(
              'relative p-2 rounded-lg transition-colors',
              logOpen
                ? 'text-primary bg-primary/10'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
            )}
          >
            <Bell className="size-[18px]" />
            {activityLog.length > 0 && (
              <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-destructive rounded-full ring-2 ring-background flex items-center justify-center">
                <span className="text-[9px] font-bold text-white tabular-nums">
                  {activityLog.length > 9 ? '9+' : activityLog.length}
                </span>
              </span>
            )}
          </button>

          {/* Command Center */}
          <NavLink
            to="/command-center"
            className={({ isActive }) =>
              cn(
                'relative p-2 rounded-lg transition-colors',
                isActive
                  ? 'text-primary bg-primary/10'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              )
            }
          >
            <Calendar className="size-[18px]" />
          </NavLink>

          {/* Current User Avatar */}
          <CurrentUserAvatar />
        </div>
      </div>

      {/* Mobile Nav */}
      <nav className="md:hidden flex items-center gap-0.5 px-3 pb-2 overflow-x-auto scrollbar-none">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              cn(
                'relative shrink-0 px-2.5 py-1.5 text-[12px] font-medium rounded-md transition-all whitespace-nowrap',
                isActive
                  ? 'text-primary bg-primary/8'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              )
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Activity Log Panel */}
      <ActivityLogPanel
        open={logOpen}
        onClose={() => setLogOpen(false)}
        onlineUsers={onlineUsers}
        activityLog={activityLog}
        onReset={resetAll}
      />
    </header>
  );
}

/* ===== Current User Avatar ===== */

function CurrentUserAvatar() {
  const { currentUser } = useCollab();

  if (currentUser) {
    return (
      <div
        className="size-8 rounded-full flex items-center justify-center text-xs font-semibold text-white ring-2 ring-border/50 shrink-0 cursor-default"
        style={{ backgroundColor: currentUser.userColor }}
        title={currentUser.userName}
      >
        {currentUser.userName.charAt(0).toUpperCase()}
      </div>
    );
  }

  return (
    <div className="size-8 rounded-full bg-muted flex items-center justify-center ring-2 ring-border/50 shrink-0">
      <Users className="size-4 text-muted-foreground" />
    </div>
  );
}
