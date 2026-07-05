import { useState, useMemo, memo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CalendarDays,
  Globe,
  Users,
  Package,
  ChevronDown,
  ChevronRight,
  Calendar,
  CheckCircle2,
  Circle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { useCollab } from '@/components/CollaborationProvider';

const MONTHS = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
const CURRENT_MONTH_INDEX = 6;
const YEARS = [2025, 2026, 2027];

/* ===== Timeline day event (shown inside expanded month detail) ===== */

interface ITimelineDayEvent {
  day: number;
  campaignName: string;
  campaignId: string;
  title: string;
  assignee: string;
  completed: boolean;
}

interface ITimelineMonthNode {
  monthIndex: number;
  campaignId: string;
  campaignName: string;
  region: string;
  status: 'planning' | 'active' | 'completed';
  progress: number;
  influencerCount: number;
  productCount: number;
  events: ITimelineDayEvent[];
}

/* ===== 8 marketing campaign nodes ===== */

// Fallback data used when collaboration store is empty
const FALLBACK_TIMELINE_DATA: ITimelineMonthNode[] = [
  {
    monthIndex: 1, campaignId: '3', campaignName: "Valentine's Day", region: 'EU',
    status: 'completed', progress: 100, influencerCount: 18, productCount: 3,
    events: [
      { day: 5, campaignName: "Valentine's Day", campaignId: '3', title: 'Campaign Brief', assignee: 'Emma Liu', completed: true },
      { day: 10, campaignName: "Valentine's Day", campaignId: '3', title: 'Content Creation', assignee: 'Content Team', completed: true },
      { day: 14, campaignName: "Valentine's Day", campaignId: '3', title: "Valentine's Day", assignee: 'All', completed: true },
      { day: 20, campaignName: "Valentine's Day", campaignId: '3', title: 'Final Report', assignee: 'Analytics', completed: true },
    ],
  },
  {
    monthIndex: 3, campaignId: '4', campaignName: 'Easter', region: 'EU',
    status: 'completed', progress: 100, influencerCount: 12, productCount: 4,
    events: [
      { day: 1, campaignName: 'Easter', campaignId: '4', title: 'Product Selection', assignee: 'Merchandising', completed: true },
      { day: 8, campaignName: 'Easter', campaignId: '4', title: 'Outreach Start', assignee: 'Outreach Team', completed: true },
      { day: 15, campaignName: 'Easter', campaignId: '4', title: 'Video Deadline', assignee: 'Content Team', completed: true },
      { day: 20, campaignName: 'Easter', campaignId: '4', title: 'Easter Sunday', assignee: 'All', completed: true },
    ],
  },
  {
    monthIndex: 4, campaignId: '5', campaignName: "Mother's Day", region: 'US',
    status: 'completed', progress: 100, influencerCount: 22, productCount: 6,
    events: [
      { day: 1, campaignName: "Mother's Day", campaignId: '5', title: 'Brief Sent', assignee: 'Sarah Chen', completed: true },
      { day: 5, campaignName: "Mother's Day", campaignId: '5', title: 'Samples Shipped', assignee: 'Logistics', completed: true },
      { day: 10, campaignName: "Mother's Day", campaignId: '5', title: 'Content Live', assignee: 'Content Team', completed: true },
      { day: 11, campaignName: "Mother's Day", campaignId: '5', title: "Mother's Day", assignee: 'All', completed: true },
    ],
  },
  {
    monthIndex: 6, campaignId: '1', campaignName: 'Prime Day', region: 'US',
    status: 'active', progress: 70, influencerCount: 36, productCount: 5,
    events: [
      { day: 1, campaignName: 'Prime Day', campaignId: '1', title: 'Sample Shipped', assignee: 'Logistics', completed: true },
      { day: 3, campaignName: 'Prime Day', campaignId: '1', title: 'Creator Confirmed', assignee: 'Sarah Chen', completed: true },
      { day: 8, campaignName: 'Prime Day', campaignId: '1', title: 'Video Published', assignee: 'Content Team', completed: false },
      { day: 10, campaignName: 'Prime Day', campaignId: '1', title: 'Prime Day', assignee: 'All', completed: false },
      { day: 15, campaignName: 'Prime Day', campaignId: '1', title: 'Data Review', assignee: 'Analytics', completed: false },
    ],
  },
  {
    monthIndex: 7, campaignId: '2', campaignName: 'Back To School', region: 'Global',
    status: 'planning', progress: 25, influencerCount: 24, productCount: 8,
    events: [
      { day: 20, campaignName: 'Back To School', campaignId: '2', title: 'Product Selection', assignee: 'Merchandising', completed: true },
      { day: 25, campaignName: 'Back To School', campaignId: '2', title: 'Brief Draft', assignee: 'Mike Ross', completed: false },
    ],
  },
  {
    monthIndex: 9, campaignId: '6', campaignName: 'Halloween', region: 'US',
    status: 'planning', progress: 10, influencerCount: 15, productCount: 4,
    events: [
      { day: 1, campaignName: 'Halloween', campaignId: '6', title: 'Concept Dev', assignee: 'Creative', completed: false },
      { day: 15, campaignName: 'Halloween', campaignId: '6', title: 'Outreach', assignee: 'Outreach Team', completed: false },
      { day: 31, campaignName: 'Halloween', campaignId: '6', title: 'Halloween', assignee: 'All', completed: false },
    ],
  },
  {
    monthIndex: 10, campaignId: '7', campaignName: 'Black Friday', region: 'Global',
    status: 'planning', progress: 5, influencerCount: 40, productCount: 10,
    events: [
      { day: 1, campaignName: 'Black Friday', campaignId: '7', title: 'Strategy Meeting', assignee: 'Sarah Chen', completed: false },
      { day: 15, campaignName: 'Black Friday', campaignId: '7', title: 'Creator Outreach', assignee: 'Outreach Team', completed: false },
      { day: 27, campaignName: 'Black Friday', campaignId: '7', title: 'Black Friday', assignee: 'All', completed: false },
    ],
  },
  {
    monthIndex: 11, campaignId: '8', campaignName: 'Christmas', region: 'Global',
    status: 'planning', progress: 0, influencerCount: 30, productCount: 7,
    events: [
      { day: 1, campaignName: 'Christmas', campaignId: '8', title: 'Planning Start', assignee: 'Mike Ross', completed: false },
      { day: 15, campaignName: 'Christmas', campaignId: '8', title: 'Content Deadline', assignee: 'Content Team', completed: false },
      { day: 25, campaignName: 'Christmas', campaignId: '8', title: 'Christmas Day', assignee: 'All', completed: false },
    ],
  },
];

function buildTimelineData(campaigns: import('@/data/campaigns').ICampaign[]): ITimelineMonthNode[] {
  if (campaigns.length === 0) return FALLBACK_TIMELINE_DATA;
  return campaigns.map((c) => ({
    monthIndex: c.monthIndex,
    campaignId: c.id,
    campaignName: c.name,
    region: c.region,
    status: c.status,
    progress: c.progress,
    influencerCount: c.influencerCount,
    productCount: c.productCount,
    events: c.milestones.map((m) => ({
      day: new Date(m.date).getDate(),
      campaignName: c.name,
      campaignId: c.id,
      title: m.title,
      assignee: m.assignee,
      completed: m.completed,
    })),
  }));
}

/* ===== Helpers ===== */

function getProgressColor(progress: number): string {
  if (progress >= 80) return 'bg-success';
  if (progress >= 40) return 'bg-primary';
  return 'bg-warning';
}

function getStatusBadge(status: string): { label: string; variant: 'default' | 'secondary' | 'outline' } {
  switch (status) {
    case 'active': return { label: '进行中', variant: 'default' };
    case 'planning': return { label: '规划中', variant: 'secondary' };
    default: return { label: '已完成', variant: 'outline' };
  }
}

/* ===== Row definitions (boustrophedon / zigzag pattern) ===== */

const ROWS = [
  { months: [0, 1, 2, 3], direction: 'ltr' as const },
  { months: [7, 6, 5, 4], direction: 'rtl' as const },
  { months: [8, 9, 10, 11], direction: 'ltr' as const },
];

/* ===== Main component ===== */

export default memo(function TimelineAxisSection() {
  const navigate = useNavigate();
  const { campaigns, updateCampaign } = useCollab();
  const [selectedYear, setSelectedYear] = useState(2026);
  const [expandedMonth, setExpandedMonth] = useState<number | null>(null);

  const timelineData = useMemo(() => buildTimelineData(campaigns), [campaigns]);

  const dataMap = useMemo(() => {
    const map = new Map<number, ITimelineMonthNode>();
    timelineData.forEach((node) => map.set(node.monthIndex, node));
    return map;
  }, [timelineData]);

  const toggleMonth = (monthIndex: number) => {
    setExpandedMonth((prev) => (prev === monthIndex ? null : monthIndex));
  };

  const expandedNode = expandedMonth !== null ? dataMap.get(expandedMonth) : null;

  return (
    <section className="w-full py-8 md:py-12">
      <div className="max-w-[1600px] mx-auto px-4 md:px-6">
        {/* ===== Header ===== */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-semibold text-foreground tracking-tight">
              营销作战时间轴
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              点击月份标记展开日级别详情
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 text-xs"
              onClick={() => navigate('/calendar')}
            >
              <CalendarDays className="size-3.5" />
              Calendar View
            </Button>
            <Select
              value={String(selectedYear)}
              onValueChange={(v) => setSelectedYear(Number(v))}
            >
              <SelectTrigger className="w-[110px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {YEARS.map((y) => (
                  <SelectItem key={y} value={String(y)}>{y}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* ===== Timeline: 3 zigzag rows ===== */}
        <div className="space-y-0">
          {ROWS.map((row, rowIdx) => (
            <div key={rowIdx}>
              {/* Row connector from previous row */}
              {rowIdx > 0 && (
                <div className="flex justify-end px-4 py-1">
                  <div className="w-px h-8 bg-border" />
                </div>
              )}

              {/* Timeline Row */}
              <TimelineRow
                months={row.months}
                direction={row.direction}
                dataMap={dataMap}
                expandedMonth={expandedMonth}
                onToggleMonth={toggleMonth}
                onNodeClick={(campaignId) => navigate(`/campaigns/${campaignId}`)}
              />

              {/* Expandable month detail panel */}
              {row.months.includes(expandedMonth ?? -1) && expandedNode && (
                <AnimatePresence>
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="mx-2 my-3 rounded-2xl border border-border/50 bg-card p-5 shadow-sm">
                      <MonthDetailPanel
                        node={expandedNode}
                        onClose={() => setExpandedMonth(null)}
                        onCampaignClick={(id) => navigate(`/campaigns/${id}`)}
                      />
                    </div>
                  </motion.div>
                </AnimatePresence>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});

/* ====================================================================
   Sub-components
   ==================================================================== */

/* ---------- Timeline Row ---------- */

interface TimelineRowProps {
  months: number[];
  direction: 'ltr' | 'rtl';
  dataMap: Map<number, ITimelineMonthNode>;
  expandedMonth: number | null;
  onToggleMonth: (monthIndex: number) => void;
  onNodeClick: (campaignId: string) => void;
}

const TimelineRow = memo(function TimelineRow({
  months,
  direction,
  dataMap,
  expandedMonth,
  onToggleMonth,
  onNodeClick,
}: TimelineRowProps) {
  return (
    <div className="relative">
      {/* Campaign card zone (above the line) */}
      <div className="relative h-[140px]">
        {months.map((monthIdx) => {
          const node = dataMap.get(monthIdx);
          if (!node) return null;
          const posIdx = months.indexOf(monthIdx);
          const left = (posIdx / (months.length - 1)) * 100;
          return (
            <motion.div
              key={node.campaignId}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: posIdx * 0.08 }}
              className="absolute"
              style={{
                left: `${left}%`,
                bottom: 0,
                transform: 'translateX(-50%)',
              }}
            >
              {/* Vertical connector to line */}
              <div className="absolute left-1/2 -translate-x-1/2 bottom-0 w-px h-5 bg-border/60" />
              <CampaignMiniCard
                node={node}
                onClick={() => onNodeClick(node.campaignId)}
              />
            </motion.div>
          );
        })}
      </div>

      {/* Timeline line + dots + month labels */}
      <div className="relative">
        {/* The line */}
        <div className="relative h-[2px] bg-border rounded-full mx-[4%]">
          {months.map((monthIdx, posIdx) => {
            const node = dataMap.get(monthIdx);
            const left = (posIdx / (months.length - 1)) * 100;
            const isCurrent = monthIdx === CURRENT_MONTH_INDEX;
            const isExpanded = expandedMonth === monthIdx;

            return (
              <div
                key={monthIdx}
                className="absolute -translate-x-1/2 -top-[5px] flex flex-col items-center"
                style={{ left: `${left}%` }}
              >
                {/* Dot: red for campaign, blue for current month, gray otherwise */}
                <div
                  className={cn(
                    'w-[12px] h-[12px] rounded-full border-2 transition-all duration-200',
                    node
                      ? 'bg-destructive border-destructive cursor-pointer hover:scale-150'
                      : isCurrent
                        ? 'bg-primary border-primary'
                        : 'bg-background border-border',
                    isExpanded && 'ring-2 ring-destructive/30 scale-150',
                  )}
                  onClick={() => node && onToggleMonth(monthIdx)}
                  role={node ? 'button' : undefined}
                  tabIndex={node ? 0 : undefined}
                  title={node ? `${node.campaignName} — 点击展开` : MONTHS[monthIdx]}
                />
              </div>
            );
          })}
        </div>

        {/* Month labels */}
        <div className="relative h-7 mt-2 mx-[4%]">
          {months.map((monthIdx, posIdx) => {
            const node = dataMap.get(monthIdx);
            const left = (posIdx / (months.length - 1)) * 100;
            const isCurrent = monthIdx === CURRENT_MONTH_INDEX;
            const isExpanded = expandedMonth === monthIdx;

            return (
              <button
                key={monthIdx}
                type="button"
                onClick={() => onToggleMonth(monthIdx)}
                className={cn(
                  'absolute -translate-x-1/2 text-xs select-none flex items-center gap-0.5 transition-colors rounded-md px-1.5 py-0.5',
                  isExpanded
                    ? 'text-foreground font-semibold bg-muted'
                    : isCurrent
                      ? 'text-primary font-semibold'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/50',
                )}
                style={{ left: `${left}%` }}
              >
                {MONTHS[monthIdx]}
                {isExpanded ? (
                  <ChevronDown className="size-3" />
                ) : node ? (
                  <ChevronRight className="size-3 opacity-50" />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
});

/* ---------- Campaign mini card (red dot summary) ---------- */

interface CampaignMiniCardProps {
  node: ITimelineMonthNode;
  onClick: () => void;
}

const CampaignMiniCard = memo(function CampaignMiniCard({ node, onClick }: CampaignMiniCardProps) {
  return (
    <motion.button
      whileHover={{ y: -4, transition: { duration: 0.15 } }}
      onClick={onClick}
      className={cn(
        'w-[180px] rounded-xl bg-card border border-border/50 p-3 text-left',
        'shadow-[0_1px_3px_rgba(0_0_0_0.06),0_4px_12px_rgba(0_0_0_0.04)]',
        'hover:shadow-[0_4px_12px_rgba(0_0_0_0.08),0_8px_24px_rgba(0_0_0_0.06)]',
        'hover:border-border transition-all duration-200 cursor-pointer',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
      )}
    >
      {/* Title + status */}
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[13px] font-semibold text-foreground truncate">{node.campaignName}</span>
        <Badge
          variant={getStatusBadge(node.status).variant}
          className="text-[9px] px-1.5 py-0 h-4 shrink-0 ml-1"
        >
          {getStatusBadge(node.status).label}
        </Badge>
      </div>

      {/* Region + date */}
      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mb-2.5">
        <Globe className="size-3" />
        <span>{node.region}</span>
        <span className="text-border/70">·</span>
        <Calendar className="size-3" />
        <span>{MONTHS[node.monthIndex]}</span>
      </div>

      {/* Progress */}
      <div className="mb-2.5">
        <div className="flex items-center justify-between text-[10px] mb-0.5">
          <span className="text-muted-foreground">完成度</span>
          <span className="font-medium tabular-nums text-foreground">{node.progress}%</span>
        </div>
        <div className="w-full h-1 rounded-full bg-secondary overflow-hidden">
          <div
            className={cn('h-full rounded-full transition-all duration-500', getProgressColor(node.progress))}
            style={{ width: `${node.progress}%` }}
          />
        </div>
      </div>

      {/* Counts */}
      <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
        <span className="flex items-center gap-1">
          <Users className="size-3" />
          {node.influencerCount}
        </span>
        <span className="flex items-center gap-1">
          <Package className="size-3" />
          {node.productCount}
        </span>
      </div>
    </motion.button>
  );
});

/* ---------- Month Detail Panel (expanded day-level timeline) ---------- */

interface MonthDetailPanelProps {
  node: ITimelineMonthNode;
  onClose: () => void;
  onCampaignClick: (campaignId: string) => void;
}

const MonthDetailPanel = memo(function MonthDetailPanel({ node, onClose, onCampaignClick }: MonthDetailPanelProps) {
  const maxDay = node.events.length > 0 ? Math.max(...node.events.map((e) => e.day), 28) : 28;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <h3 className="text-base font-semibold text-foreground">
            {MONTHS[node.monthIndex]} — {node.campaignName}
          </h3>
          <Badge variant={getStatusBadge(node.status).variant} className="text-xs">
            {getStatusBadge(node.status).label}
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="text-xs gap-1 text-primary"
            onClick={() => onCampaignClick(node.campaignId)}
          >
            完整看板
            <ChevronRight className="size-3" />
          </Button>
          <button
            type="button"
            onClick={onClose}
            className="text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1 rounded-md hover:bg-muted"
          >
            收起
          </button>
        </div>
      </div>

      {/* Horizontal mini-timeline with day-level detail */}
      <div className="overflow-x-auto pb-2">
        <div className="relative min-w-[600px]">
          {/* Day line */}
          <div className="relative h-[2px] bg-border rounded-full mx-6">
            {node.events.map((event) => {
              const left = ((event.day - 1) / (maxDay - 1)) * 100;
              return (
                <div
                  key={`${event.day}-${event.title}`}
                  className="absolute -translate-x-1/2 -top-[5px]"
                  style={{ left: `${left}%` }}
                >
                  {event.completed ? (
                    <CheckCircle2 className="size-[12px] text-success" />
                  ) : (
                    <Circle className="size-[12px] text-muted-foreground/60" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Day labels */}
          <div className="relative h-5 mt-1.5 mx-6">
            {node.events.map((event) => {
              const left = ((event.day - 1) / (maxDay - 1)) * 100;
              return (
                <span
                  key={`label-${event.day}-${event.title}`}
                  className="absolute -translate-x-1/2 text-[10px] text-muted-foreground tabular-nums"
                  style={{ left: `${left}%` }}
                >
                  {event.day}
                </span>
              );
            })}
          </div>

          {/* Event detail cards */}
          <div className="relative min-h-[80px] mt-2 mx-6">
            {node.events.map((event) => {
              const left = ((event.day - 1) / (maxDay - 1)) * 100;
              return (
                <div
                  key={`card-${event.day}-${event.title}`}
                  className="absolute -translate-x-1/2 w-[100px]"
                  style={{ left: `${left}%` }}
                >
                  {/* Connector */}
                  <div className="w-px h-3 bg-border/50 mx-auto" />
                  {/* Card */}
                  <div className="rounded-lg border border-border/40 bg-background p-2 shadow-[0_1px_2px_rgba(0_0_0_0.04)]">
                    <div
                      className={cn(
                        'text-[11px] font-medium leading-tight truncate',
                        event.completed ? 'text-foreground' : 'text-muted-foreground',
                      )}
                    >
                      {event.title}
                    </div>
                    <div className="text-[10px] text-muted-foreground mt-0.5 truncate">
                      {event.assignee}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quick stats */}
      <div className="flex items-center gap-4 mt-4 pt-3 border-t border-border/30">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Users className="size-3.5" />
          <span className="font-medium text-foreground tabular-nums">{node.influencerCount}</span>
          关联达人
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Package className="size-3.5" />
          <span className="font-medium text-foreground tabular-nums">{node.productCount}</span>
          关联产品
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="text-[10px]">完成度</span>
          <div className="w-16 h-1.5 rounded-full bg-secondary overflow-hidden">
            <div
              className={cn('h-full rounded-full', getProgressColor(node.progress))}
              style={{ width: `${node.progress}%` }}
            />
          </div>
          <span className="font-medium text-foreground tabular-nums">{node.progress}%</span>
        </div>
      </div>
    </div>
  );
});
