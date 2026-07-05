import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Calendar, Globe, Users, Package, ArrowLeft } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

/* ===== Inline timeline data (matches TimelineAxisSection) ===== */

interface ICalendarEvent {
  day: number;
  campaignId: string;
  campaignName: string;
  region: string;
  status: 'planning' | 'active' | 'completed';
  progress: number;
  influencerCount: number;
  productCount: number;
  title: string;
}

const CALENDAR_EVENTS: Record<number, ICalendarEvent[]> = {
  1: [
    { day: 5, campaignId: '3', campaignName: "Valentine's Day", region: 'EU', status: 'completed', progress: 100, influencerCount: 18, productCount: 3, title: 'Campaign Brief' },
    { day: 10, campaignId: '3', campaignName: "Valentine's Day", region: 'EU', status: 'completed', progress: 100, influencerCount: 18, productCount: 3, title: 'Content Creation' },
    { day: 14, campaignId: '3', campaignName: "Valentine's Day", region: 'EU', status: 'completed', progress: 100, influencerCount: 18, productCount: 3, title: "Valentine's Day" },
    { day: 20, campaignId: '3', campaignName: "Valentine's Day", region: 'EU', status: 'completed', progress: 100, influencerCount: 18, productCount: 3, title: 'Final Report' },
  ],
  3: [
    { day: 1, campaignId: '4', campaignName: 'Easter', region: 'EU', status: 'completed', progress: 100, influencerCount: 12, productCount: 4, title: 'Product Selection' },
    { day: 8, campaignId: '4', campaignName: 'Easter', region: 'EU', status: 'completed', progress: 100, influencerCount: 12, productCount: 4, title: 'Outreach Start' },
    { day: 15, campaignId: '4', campaignName: 'Easter', region: 'EU', status: 'completed', progress: 100, influencerCount: 12, productCount: 4, title: 'Video Deadline' },
    { day: 20, campaignId: '4', campaignName: 'Easter', region: 'EU', status: 'completed', progress: 100, influencerCount: 12, productCount: 4, title: 'Easter Sunday' },
  ],
  4: [
    { day: 1, campaignId: '5', campaignName: "Mother's Day", region: 'US', status: 'completed', progress: 100, influencerCount: 22, productCount: 6, title: 'Brief Sent' },
    { day: 5, campaignId: '5', campaignName: "Mother's Day", region: 'US', status: 'completed', progress: 100, influencerCount: 22, productCount: 6, title: 'Samples Shipped' },
    { day: 10, campaignId: '5', campaignName: "Mother's Day", region: 'US', status: 'completed', progress: 100, influencerCount: 22, productCount: 6, title: 'Content Live' },
    { day: 11, campaignId: '5', campaignName: "Mother's Day", region: 'US', status: 'completed', progress: 100, influencerCount: 22, productCount: 6, title: "Mother's Day" },
  ],
  6: [
    { day: 1, campaignId: '1', campaignName: 'Prime Day', region: 'US', status: 'active', progress: 70, influencerCount: 36, productCount: 5, title: 'Sample Shipped' },
    { day: 3, campaignId: '1', campaignName: 'Prime Day', region: 'US', status: 'active', progress: 70, influencerCount: 36, productCount: 5, title: 'Creator Confirmed' },
    { day: 8, campaignId: '1', campaignName: 'Prime Day', region: 'US', status: 'active', progress: 70, influencerCount: 36, productCount: 5, title: 'Video Published' },
    { day: 10, campaignId: '1', campaignName: 'Prime Day', region: 'US', status: 'active', progress: 70, influencerCount: 36, productCount: 5, title: 'Prime Day' },
    { day: 15, campaignId: '1', campaignName: 'Prime Day', region: 'US', status: 'active', progress: 70, influencerCount: 36, productCount: 5, title: 'Data Review' },
  ],
  7: [
    { day: 20, campaignId: '2', campaignName: 'Back To School', region: 'Global', status: 'planning', progress: 25, influencerCount: 24, productCount: 8, title: 'Product Selection' },
    { day: 25, campaignId: '2', campaignName: 'Back To School', region: 'Global', status: 'planning', progress: 25, influencerCount: 24, productCount: 8, title: 'Brief Draft' },
  ],
  9: [
    { day: 1, campaignId: '6', campaignName: 'Halloween', region: 'US', status: 'planning', progress: 10, influencerCount: 15, productCount: 4, title: 'Concept Dev' },
    { day: 15, campaignId: '6', campaignName: 'Halloween', region: 'US', status: 'planning', progress: 10, influencerCount: 15, productCount: 4, title: 'Outreach' },
    { day: 31, campaignId: '6', campaignName: 'Halloween', region: 'US', status: 'planning', progress: 10, influencerCount: 15, productCount: 4, title: 'Halloween' },
  ],
  10: [
    { day: 1, campaignId: '7', campaignName: 'Black Friday', region: 'Global', status: 'planning', progress: 5, influencerCount: 40, productCount: 10, title: 'Strategy Meeting' },
    { day: 15, campaignId: '7', campaignName: 'Black Friday', region: 'Global', status: 'planning', progress: 5, influencerCount: 40, productCount: 10, title: 'Creator Outreach' },
    { day: 27, campaignId: '7', campaignName: 'Black Friday', region: 'Global', status: 'planning', progress: 5, influencerCount: 40, productCount: 10, title: 'Black Friday' },
  ],
  11: [
    { day: 1, campaignId: '8', campaignName: 'Christmas', region: 'Global', status: 'planning', progress: 0, influencerCount: 30, productCount: 7, title: 'Planning Start' },
    { day: 15, campaignId: '8', campaignName: 'Christmas', region: 'Global', status: 'planning', progress: 0, influencerCount: 30, productCount: 7, title: 'Content Deadline' },
    { day: 25, campaignId: '8', campaignName: 'Christmas', region: 'Global', status: 'planning', progress: 0, influencerCount: 30, productCount: 7, title: 'Christmas Day' },
  ],
};

/* ===== Helpers ===== */

function getStatusDot(status: string): string {
  switch (status) {
    case 'active': return 'bg-primary';
    case 'planning': return 'bg-warning';
    default: return 'bg-success';
  }
}

function getStatusBadge(status: string): { label: string; variant: 'default' | 'secondary' | 'outline' } {
  switch (status) {
    case 'active': return { label: 'Active', variant: 'default' };
    case 'planning': return { label: 'Planning', variant: 'secondary' };
    default: return { label: 'Completed', variant: 'outline' };
  }
}

function getProgressColor(progress: number): string {
  if (progress >= 80) return 'bg-success';
  if (progress >= 40) return 'bg-primary';
  return 'bg-warning';
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfWeek(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

/* ===== Main Component ===== */

export default function MarketingCalendarPage() {
  const navigate = useNavigate();
  const [currentMonth, setCurrentMonth] = useState(6); // July
  const [currentYear, setCurrentYear] = useState(2026);

  const prevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDayOfWeek = getFirstDayOfWeek(currentYear, currentMonth);
  const monthEvents = CALENDAR_EVENTS[currentMonth] || [];

  // Previous month padding
  const prevMonthDays = currentMonth === 0
    ? getDaysInMonth(currentYear - 1, 11)
    : getDaysInMonth(currentYear, currentMonth - 1);

  const calendarDays = useMemo(() => {
    const days: Array<{
      day: number;
      isCurrentMonth: boolean;
      isToday: boolean;
      events: ICalendarEvent[];
    }> = [];

    // Previous month padding
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      days.push({
        day: prevMonthDays - i,
        isCurrentMonth: false,
        isToday: false,
        events: [],
      });
    }

    // Current month
    for (let d = 1; d <= daysInMonth; d++) {
      const dayEvents = monthEvents.filter((e) => e.day === d);
      days.push({
        day: d,
        isCurrentMonth: true,
        isToday: d === 10 && currentMonth === 6 && currentYear === 2026,
        events: dayEvents,
      });
    }

    // Next month padding
    const remaining = 42 - days.length;
    for (let d = 1; d <= remaining; d++) {
      days.push({
        day: d,
        isCurrentMonth: false,
        isToday: false,
        events: [],
      });
    }

    return days;
  }, [currentMonth, currentYear, daysInMonth, firstDayOfWeek, prevMonthDays, monthEvents]);

  const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="space-y-6">
      {/* Back + Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="gap-1.5 text-muted-foreground">
            <ArrowLeft className="size-4" />
            Back
          </Button>
          <div>
            <h1 className="text-2xl font-semibold text-foreground tracking-tight">Marketing Calendar</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Day-level view of all campaign milestones
            </p>
          </div>
        </div>
      </div>

      {/* Calendar Navigation */}
      <div className="flex items-center justify-between rounded-2xl border border-border/50 bg-card p-4">
        <Button variant="ghost" size="sm" onClick={prevMonth} className="gap-1">
          <ChevronLeft className="size-4" />
          Prev
        </Button>
        <div className="flex items-center gap-3">
          <Calendar className="size-5 text-primary" />
          <h2 className="text-xl font-semibold text-foreground tabular-nums">
            {MONTH_NAMES[currentMonth]} {currentYear}
          </h2>
        </div>
        <Button variant="ghost" size="sm" onClick={nextMonth} className="gap-1">
          Next
          <ChevronRight className="size-4" />
        </Button>
      </div>

      {/* Day name headers */}
      <div className="grid grid-cols-7 gap-px">
        {DAY_NAMES.map((day) => (
          <div
            key={day}
            className="text-center text-xs font-medium text-muted-foreground py-2"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <motion.div
        key={`${currentYear}-${currentMonth}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="grid grid-cols-7 gap-px rounded-2xl border border-border/50 bg-border/30 overflow-hidden"
      >
        {calendarDays.map((dayInfo, idx) => (
          <div
            key={idx}
            className={cn(
              'min-h-[110px] p-2.5 bg-card transition-colors',
              !dayInfo.isCurrentMonth && 'bg-muted/20',
              dayInfo.isToday && 'ring-2 ring-inset ring-primary/20',
            )}
          >
            {/* Day number */}
            <div className="flex items-center justify-between mb-1.5">
              <span
                className={cn(
                  'text-xs font-medium tabular-nums w-6 h-6 flex items-center justify-center rounded-full',
                  dayInfo.isCurrentMonth
                    ? dayInfo.isToday
                      ? 'bg-primary text-primary-foreground'
                      : 'text-foreground'
                    : 'text-muted-foreground/30',
                )}
              >
                {dayInfo.day}
              </span>
              {dayInfo.events.length > 0 && (
                <span className="size-2 rounded-full bg-destructive shrink-0" />
              )}
            </div>

            {/* Events */}
            <div className="space-y-1">
              {dayInfo.events.map((event, eIdx) => (
                <button
                  key={eIdx}
                  type="button"
                  onClick={() => navigate(`/campaigns/${event.campaignId}`)}
                  className="w-full text-left rounded-md px-2 py-1 text-[11px] transition-colors hover:bg-muted/60 group"
                >
                  <div className="flex items-center gap-1.5">
                    <span className={cn('size-1.5 rounded-full shrink-0', getStatusDot(event.status))} />
                    <span className="truncate text-foreground font-medium group-hover:text-primary transition-colors">
                      {event.title}
                    </span>
                  </div>
                  <div className="text-[10px] text-muted-foreground truncate mt-0.5 pl-3">
                    {event.campaignName}
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </motion.div>

      {/* Active campaigns summary */}
      {monthEvents.length > 0 && (
        <div className="rounded-2xl border border-border/50 bg-card p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">
            Campaigns in {MONTH_NAMES[currentMonth]}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {/* Deduplicate by campaignId */}
            {Array.from(
              new Map(monthEvents.map((e) => [e.campaignId, e])).values(),
            ).map((event) => (
              <button
                key={event.campaignId}
                type="button"
                onClick={() => navigate(`/campaigns/${event.campaignId}`)}
                className="flex items-start gap-3 rounded-xl border border-border/40 p-3 text-left transition-all hover:-translate-y-0.5 hover:shadow-sm hover:border-border"
              >
                <div className={cn('size-3 rounded-full shrink-0 mt-1', getStatusDot(event.status))} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-semibold text-foreground truncate">{event.campaignName}</span>
                    <Badge variant={getStatusBadge(event.status).variant} className="text-[9px] px-1.5 py-0 h-4 shrink-0">
                      {getStatusBadge(event.status).label}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground mb-2">
                    <span className="flex items-center gap-1">
                      <Globe className="size-3" />
                      {event.region}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="size-3" />
                      {event.influencerCount}
                    </span>
                    <span className="flex items-center gap-1">
                      <Package className="size-3" />
                      {event.productCount}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 rounded-full bg-secondary overflow-hidden">
                      <div
                        className={cn('h-full rounded-full', getProgressColor(event.progress))}
                        style={{ width: `${event.progress}%` }}
                      />
                    </div>
                    <span className="text-[11px] font-medium tabular-nums text-foreground shrink-0">
                      {event.progress}%
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
