import { memo, useCallback, useMemo } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  Globe,
  User,
  Users,
  Package,
  CheckCircle2,
  Circle,
  ArrowRight,
} from "lucide-react";
import type { ICampaign } from "@/data/campaigns";

interface CampaignDrawerProps {
  campaign: ICampaign | null;
  open: boolean;
  onClose: () => void;
  onStatusChange: (id: string, status: ICampaign["status"]) => void;
}

const STATUS_CYCLE: ICampaign["status"][] = ["planning", "active", "completed"];

const STATUS_CONFIG: Record<
  ICampaign["status"],
  { label: string; variant: "secondary" | "default" | "outline"; dot: string }
> = {
  planning: { label: "Planning", variant: "secondary", dot: "bg-warning" },
  active: { label: "Active", variant: "default", dot: "bg-primary" },
  completed: { label: "Completed", variant: "outline", dot: "bg-success" },
};

function getProgressColor(progress: number): string {
  if (progress >= 80) return "bg-success";
  if (progress >= 40) return "bg-primary";
  return "bg-warning";
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatNumber(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
}

export default memo(function CampaignDrawer({
  campaign,
  open,
  onClose,
  onStatusChange,
}: CampaignDrawerProps) {
  const handleCycleStatus = useCallback(() => {
    if (!campaign) return;
    const currentIndex = STATUS_CYCLE.indexOf(campaign.status);
    const nextIndex = (currentIndex + 1) % STATUS_CYCLE.length;
    onStatusChange(campaign.id, STATUS_CYCLE[nextIndex]);
  }, [campaign, onStatusChange]);

  const completedMilestones = useMemo(() => {
    if (!campaign) return 0;
    return campaign.milestones.filter((m) => m.completed).length;
  }, [campaign]);

  if (!campaign) return null;

  const statusInfo = STATUS_CONFIG[campaign.status];
  const progressColor = getProgressColor(campaign.progress);

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent
        side="right"
        className="w-full max-w-md border-l border-border/40 bg-background p-0"
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <SheetHeader className="border-b border-border/40 px-6 py-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <SheetTitle className="text-xl font-semibold tracking-tight text-foreground">
                  {campaign.name}
                </SheetTitle>
                <SheetDescription className="mt-1 text-sm text-muted-foreground">
                  Campaign Mission Control
                </SheetDescription>
              </div>
              <Badge variant={statusInfo.variant} className="shrink-0 gap-1.5">
                <span className={`h-1.5 w-1.5 rounded-full ${statusInfo.dot}`} />
                {statusInfo.label}
              </Badge>
            </div>
          </SheetHeader>

          {/* Scrollable body */}
          <div className="flex-1 overflow-y-auto">
            {/* Details grid */}
            <div className="grid grid-cols-2 gap-4 px-6 py-5">
              <DetailItem icon={Calendar} label="Date" value={formatDate(campaign.date)} />
              <DetailItem icon={Globe} label="Region" value={campaign.region} />
              <DetailItem icon={User} label="Owner" value={campaign.owner} />
              <DetailItem icon={Users} label="Influencers" value={formatNumber(campaign.influencerCount)} />
            </div>

            {/* Progress */}
            <div className="px-6 pb-5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-foreground">Progress</span>
                <span className="text-sm tabular-nums text-muted-foreground">
                  {campaign.progress}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${progressColor}`}
                  style={{ width: `${campaign.progress}%` }}
                />
              </div>
            </div>

            {/* Milestones */}
            <div className="px-6 pb-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-foreground">Milestones</h3>
                <span className="text-xs text-muted-foreground">
                  {completedMilestones}/{campaign.milestones.length}
                </span>
              </div>
              <div className="space-y-0">
                {campaign.milestones.map((milestone, index) => (
                  <div key={milestone.id} className="relative flex gap-3 pb-4">
                    {/* Vertical line */}
                    {index < campaign.milestones.length - 1 && (
                      <div className="absolute left-[9px] top-5 h-full w-px bg-border" />
                    )}
                    {/* Dot */}
                    <div className="relative z-10 mt-0.5 shrink-0">
                      {milestone.completed ? (
                        <CheckCircle2 className="size-[18px] text-success" />
                      ) : (
                        <Circle className="size-[18px] text-muted-foreground" />
                      )}
                    </div>
                    {/* Content */}
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm font-medium ${
                          milestone.completed
                            ? "text-foreground"
                            : "text-muted-foreground"
                        }`}
                      >
                        {milestone.title}
                      </p>
                      <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{formatDate(milestone.date)}</span>
                        <span className="text-border">·</span>
                        <span className="truncate">{milestone.assignee}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Related resources */}
            <div className="border-t border-border/40 px-6 py-5">
              <h3 className="mb-3 text-sm font-semibold text-foreground">
                Related Resources
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <ResourceCard
                  icon={Users}
                  label="Influencers"
                  count={campaign.influencerCount}
                  color="text-primary"
                />
                <ResourceCard
                  icon={Package}
                  label="Products"
                  count={campaign.productCount}
                  color="text-chart-2"
                />
              </div>
            </div>
          </div>

          {/* Footer: Status toggle */}
          <div className="border-t border-border/40 px-6 py-4">
            <Button
              className="w-full gap-2"
              variant="outline"
              onClick={handleCycleStatus}
            >
              <ArrowRight className="size-4" />
              Move to {STATUS_CONFIG[STATUS_CYCLE[(STATUS_CYCLE.indexOf(campaign.status) + 1) % STATUS_CYCLE.length]].label}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
});

function DetailItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-border/40 bg-card p-3">
      <div className="mb-1 flex items-center gap-1.5">
        <Icon className="size-3.5 text-muted-foreground" />
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <p className="truncate text-sm font-medium text-foreground">{value}</p>
    </div>
  );
}

function ResourceCard({
  icon: Icon,
  label,
  count,
  color,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  count: number;
  color: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border/40 bg-card p-3 transition-shadow hover:shadow-sm">
      <div className={`rounded-lg bg-muted p-2 ${color}`}>
        <Icon className="size-4" />
      </div>
      <div className="min-w-0">
        <p className="text-lg font-semibold tabular-nums text-foreground">{count}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}
