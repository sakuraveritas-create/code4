import { useState, useMemo, useCallback, type FormEvent } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  Globe,
  Users,
  Package,
  PlayCircle,
  Search,
  MessageCircle,
  CheckCircle2,
  Circle,
  Plus,
  ChevronRight,
  Tag,
  Image as ImageIcon,
  Clock,
  User,
  TrendingUp,
  ExternalLink,
  FileText,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Image } from '@/components/ui/image';
import { MOCK_CAMPAIGNS, type ICampaign } from '@/data/campaigns';
import { MOCK_INFLUENCERS } from '@/data/influencers';
import { MOCK_PRODUCTS } from '@/data/products';
import { cn } from '@/lib/utils';
import { useCollab } from '@/components/CollaborationProvider';

interface MilestoneItem {
  id: string;
  title: string;
  date: string;
  assignee: string;
  completed: boolean;
}

const STATUS_CONFIG: Record<
  ICampaign['status'],
  { label: string; variant: 'default' | 'secondary' | 'outline'; dot: string }
> = {
  planning: { label: '规划中', variant: 'secondary', dot: 'bg-warning' },
  active: { label: '进行中', variant: 'default', dot: 'bg-primary' },
  completed: { label: '已完成', variant: 'outline', dot: 'bg-success' },
};

const STATUS_CYCLE: ICampaign['status'][] = ['planning', 'active', 'completed'];

function getProgressColor(progress: number): string {
  if (progress >= 80) return 'bg-success';
  if (progress >= 40) return 'bg-primary';
  return 'bg-warning';
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });
}

function formatShortDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric' });
}

// Mock related data for right panel
const MOCK_RELATED_VIDEOS = [
  { id: 'v1', title: 'Prime Day Haul — Best Kids Toys', thumbnail: '', views: '245K', platform: 'TikTok' },
  { id: 'v2', title: 'Unboxing: Castle Playset Review', thumbnail: '', views: '182K', platform: 'YouTube' },
  { id: 'v3', title: 'Summer Must-Haves for Parents', thumbnail: '', views: '98K', platform: 'Instagram' },
];

const MOCK_SEO_KEYWORDS = [
  { keyword: 'best toys prime day 2026', volume: '12.4K', rank: 3 },
  { keyword: 'kids castle playset review', volume: '8.2K', rank: 7 },
  { keyword: 'montessori toys prime day deals', volume: '5.6K', rank: 12 },
];

const MOCK_PINTEREST_BOARDS = [
  { name: 'Prime Day Kids Finds', pins: 42, impressions: '18.5K' },
  { name: 'Summer Toy Guide 2026', pins: 28, impressions: '12.1K' },
];

const MOCK_COMMUNITY_GROUPS = [
  { name: 'Prime Day Deals - Parents', members: 1240, platform: 'Facebook' },
  { name: 'Toy Review Community', members: 856, platform: 'TikTok' },
];

export default function CampaignDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { campaigns, updateCampaign, updateCampaignMilestone, addCampaignMilestone } = useCollab();
  const campaign = useMemo(() => campaigns.find((c) => c.id === id), [campaigns, id]);

  const milestones = campaign?.milestones ?? [];
  const [expandedMilestone, setExpandedMilestone] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('');
  const [newAssignee, setNewAssignee] = useState('');
  const [campaignStatus, setCampaignStatus] = useState<ICampaign['status']>(
    campaign?.status ?? 'planning',
  );

  const handleAddMilestone = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      if (!newTitle.trim() || !newDate.trim() || !campaign) return;
      const ms: MilestoneItem = {
        id: `ms-${Date.now()}`,
        title: newTitle.trim(),
        date: newDate,
        assignee: newAssignee.trim() || 'Unassigned',
        completed: false,
      };
      addCampaignMilestone(campaign.id, ms);
      setNewTitle('');
      setNewDate('');
      setNewAssignee('');
      setDialogOpen(false);
    },
    [newTitle, newDate, newAssignee, campaign, addCampaignMilestone],
  );

  const handleToggleMilestone = useCallback((msId: string) => {
    if (!campaign) return;
    const ms = milestones.find((m) => m.id === msId);
    if (!ms) return;
    updateCampaignMilestone(campaign.id, msId, { completed: !ms.completed });
  }, [campaign, milestones, updateCampaignMilestone]);

  const handleCycleStatus = useCallback(() => {
    if (!campaign) return;
    const idx = STATUS_CYCLE.indexOf(campaignStatus);
    const nextStatus = STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length];
    setCampaignStatus(nextStatus);
    updateCampaign(campaign.id, { status: nextStatus });
  }, [campaignStatus, campaign, updateCampaign]);

  const completedCount = useMemo(
    () => milestones.filter((m) => m.completed).length,
    [milestones],
  );

  // Related products/influencers sliced from mock
  const relatedProducts = useMemo(
    () => MOCK_PRODUCTS.slice(0, campaign?.productCount ? Math.min(campaign.productCount, 3) : 2),
    [campaign],
  );
  const relatedInfluencers = useMemo(
    () => MOCK_INFLUENCERS.slice(0, campaign?.influencerCount ? Math.min(campaign.influencerCount, 3) : 2),
    [campaign],
  );

  if (!campaign) {
    return (
      <div className="max-w-[1600px] mx-auto px-4 md:px-6 py-16 text-center">
        <div className="space-y-4">
          <h1 className="text-2xl font-semibold text-foreground">未找到该活动</h1>
          <p className="text-muted-foreground">你要查找的营销活动不存在。</p>
          <Button variant="outline" onClick={() => navigate('/')}>
            <ArrowLeft className="size-4 mr-2" />
            返回时间轴
          </Button>
        </div>
      </div>
    );
  }

  const statusInfo = STATUS_CONFIG[campaignStatus];
  const progressPercent = campaign.progress;

  return (
    <div className="max-w-[1600px] mx-auto px-4 md:px-6 py-6 space-y-6">
      {/* Breadcrumb & Back */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
        >
          <ArrowLeft className="size-4" />
          返回时间轴
        </button>
      </motion.div>

      {/* Campaign Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
        className="rounded-xl border border-border/50 bg-card p-6 shadow-[0_1px_3px_rgba(0_0_0_0.06),0_4px_12px_rgba(0_0_0_0.04)]"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-semibold text-foreground tracking-tight">
                {campaign.name}
              </h1>
              <Badge variant={statusInfo.variant} className="gap-1.5">
                <span className={cn('h-1.5 w-1.5 rounded-full', statusInfo.dot)} />
                {statusInfo.label}
              </Badge>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Calendar className="size-3.5" />
                {formatDate(campaign.date)}
              </span>
              <span className="flex items-center gap-1.5">
                <Globe className="size-3.5" />
                {campaign.region}
              </span>
              <span className="flex items-center gap-1.5">
                <User className="size-3.5" />
                {campaign.owner}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Progress ring */}
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-2xl font-semibold tabular-nums text-foreground">
                  {progressPercent}%
                </div>
                <div className="text-xs text-muted-foreground">完成度</div>
              </div>
              <div className="relative size-14">
                <svg className="size-14 -rotate-90" viewBox="0 0 56 56">
                  <circle
                    cx="28" cy="28" r="24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    className="text-muted/60"
                  />
                  <circle
                    cx="28" cy="28" r="24"
                    fill="none"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={`${(progressPercent / 100) * 150.8} 150.8`}
                    className={cn(
                      progressPercent >= 80
                        ? 'text-success'
                        : progressPercent >= 40
                          ? 'text-primary'
                          : 'text-warning',
                    )}
                    stroke="currentColor"
                  />
                </svg>
              </div>
            </div>

            <Button variant="outline" size="sm" onClick={handleCycleStatus}>
              <TrendingUp className="size-3.5 mr-1.5" />
              → {STATUS_CONFIG[STATUS_CYCLE[(STATUS_CYCLE.indexOf(campaignStatus) + 1) % STATUS_CYCLE.length]].label}
            </Button>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5 pt-5 border-t border-border/40">
          <StatItem icon={Users} label="关联达人" value={String(campaign.influencerCount)} />
          <StatItem icon={Package} label="关联产品" value={String(campaign.productCount)} />
          <StatItem icon={CheckCircle2} label="关键节点" value={`${completedCount}/${milestones.length}`} />
          <StatItem icon={Clock} label="剩余天数" value={String(Math.max(0, Math.ceil((new Date(campaign.date).getTime() - Date.now()) / 86400000)))} />
        </div>
      </motion.div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left: Vertical Sub-timeline (60%) */}
        <motion.div
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="lg:col-span-3"
        >
          <Card className="border-border/50 shadow-[0_1px_3px_rgba(0_0_0_0.06),0_4px_12px_rgba(0_0_0_0.04)]">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <Clock className="size-4 text-muted-foreground" />
                  活动时间线
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setDialogOpen(true)}
                  className="text-primary hover:text-primary"
                >
                  <Plus className="size-3.5 mr-1" />
                  添加节点
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="relative">
                {milestones.map((ms, idx) => {
                  const isLast = idx === milestones.length - 1;
                  const isExpanded = expandedMilestone === ms.id;

                  return (
                    <div key={ms.id} className="relative flex gap-4">
                      {/* Vertical line */}
                      {!isLast && (
                        <div
                          className={cn(
                            'absolute left-[11px] top-7 w-px',
                            ms.completed ? 'bg-success/30' : 'bg-border',
                          )}
                          style={{ height: 'calc(100% - 8px)' }}
                        />
                      )}

                      {/* Node */}
                      <div className="relative z-10 mt-1 shrink-0">
                        <button
                          onClick={() => handleToggleMilestone(ms.id)}
                          className="transition-transform hover:scale-110"
                          aria-label={`Toggle ${ms.title} completion`}
                        >
                          {ms.completed ? (
                            <CheckCircle2 className="size-[22px] text-success" />
                          ) : (
                            <Circle className="size-[22px] text-muted-foreground/50" />
                          )}
                        </button>
                      </div>

                      {/* Content */}
                      <div className="flex-1 pb-6 min-w-0">
                        <button
                          onClick={() =>
                            setExpandedMilestone(isExpanded ? null : ms.id)
                          }
                          className={cn(
                            'w-full text-left rounded-lg p-3 transition-colors',
                            'hover:bg-muted/50',
                            isExpanded && 'bg-muted/40',
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={cn(
                                'text-sm font-medium',
                                ms.completed
                                  ? 'text-foreground line-through decoration-muted-foreground/50'
                                  : 'text-foreground',
                              )}
                            >
                              {ms.title}
                            </span>
                            <ChevronRight
                              className={cn(
                                'size-4 text-muted-foreground shrink-0 transition-transform',
                                isExpanded && 'rotate-90',
                              )}
                            />
                          </div>
                          <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Calendar className="size-3" />
                              {formatShortDate(ms.date)}
                            </span>
                            <span className="text-border">·</span>
                            <span className="flex items-center gap-1">
                              <User className="size-3" />
                              {ms.assignee}
                            </span>
                          </div>

                          {/* Expanded detail */}
                          {isExpanded && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              transition={{ duration: 0.2 }}
                              className="mt-3 pt-3 border-t border-border/40 space-y-2"
                            >
                              <div className="grid grid-cols-2 gap-3">
                                <DetailBubble label="负责人" value={ms.assignee} />
                                <DetailBubble label="截止日期" value={formatDate(ms.date)} />
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {ms.completed
                                  ? '此节点已完成。'
                                  : '此节点待完成。点击圆圈可标记完成。'}
                              </div>
                            </motion.div>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}

                {milestones.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground text-sm">
                    暂无节点。添加一个开始规划。
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Right: Related Resources Panel (40%) */}
        <motion.div
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="lg:col-span-2 space-y-4"
        >
          <Accordion
            type="multiple"
            defaultValue={['products', 'influencers', 'videos']}
            className="space-y-3"
          >
            {/* Related Products */}
            <AccordionItem
              value="products"
              className="rounded-xl border border-border/50 bg-card px-4 shadow-[0_1px_3px_rgba(0_0_0_0.06),0_4px_12px_rgba(0_0_0_0.04)]"
            >
              <AccordionTrigger className="hover:no-underline py-3">
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <Package className="size-4 text-muted-foreground" />
                  关联产品
                  <Badge variant="outline" className="text-[10px] ml-1">
                    {relatedProducts.length}
                  </Badge>
                </span>
              </AccordionTrigger>
              <AccordionContent className="pb-3">
                <div className="space-y-2.5">
                  {relatedProducts.map((product) => (
                    <Link
                      key={product.id}
                      to={`/products/${product.id}`}
                      className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted/50 transition-colors group"
                    >
                      <div className="size-10 rounded-lg bg-muted/60 overflow-hidden shrink-0">
                        <Image
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-foreground truncate">
                          {product.name}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {product.category} · ${product.totalGmv.toLocaleString()} GMV
                        </div>
                      </div>
                      <ChevronRight className="size-4 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
                    </Link>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Related Influencers */}
            <AccordionItem
              value="influencers"
              className="rounded-xl border border-border/50 bg-card px-4 shadow-[0_1px_3px_rgba(0_0_0_0.06),0_4px_12px_rgba(0_0_0_0.04)]"
            >
              <AccordionTrigger className="hover:no-underline py-3">
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <Users className="size-4 text-muted-foreground" />
                  关联达人
                  <Badge variant="outline" className="text-[10px] ml-1">
                    {relatedInfluencers.length}
                  </Badge>
                </span>
              </AccordionTrigger>
              <AccordionContent className="pb-3">
                <div className="space-y-2">
                  {relatedInfluencers.map((inf) => (
                    <Link
                      key={inf.id}
                      to={`/influencers/${inf.id}`}
                      className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted/50 transition-colors group"
                    >
                      <div className="size-9 rounded-full overflow-hidden shrink-0 ring-1 ring-border/50">
                        <Image
                          src={inf.avatarUrl}
                          alt={inf.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-foreground truncate">
                          {inf.name}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {inf.platform} · {inf.country} · {inf.niche}
                        </div>
                      </div>
                      <ChevronRight className="size-4 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
                    </Link>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Related Videos */}
            <AccordionItem
              value="videos"
              className="rounded-xl border border-border/50 bg-card px-4 shadow-[0_1px_3px_rgba(0_0_0_0.06),0_4px_12px_rgba(0_0_0_0.04)]"
            >
              <AccordionTrigger className="hover:no-underline py-3">
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <PlayCircle className="size-4 text-muted-foreground" />
                  关联视频
                  <Badge variant="outline" className="text-[10px] ml-1">
                    {MOCK_RELATED_VIDEOS.length}
                  </Badge>
                </span>
              </AccordionTrigger>
              <AccordionContent className="pb-3">
                <div className="space-y-2">
                  {MOCK_RELATED_VIDEOS.map((vid) => (
                    <Link
                      key={vid.id}
                      to={`/videos/${vid.id}`}
                      className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted/50 transition-colors group"
                    >
                      <div className="size-10 rounded-lg bg-muted/60 flex items-center justify-center shrink-0">
                        <PlayCircle className="size-5 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-foreground truncate">
                          {vid.title}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {vid.platform} · {vid.views} 播放
                        </div>
                      </div>
                      <ChevronRight className="size-4 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
                    </Link>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* SEO Keywords */}
            <AccordionItem
              value="seo"
              className="rounded-xl border border-border/50 bg-card px-4 shadow-[0_1px_3px_rgba(0_0_0_0.06),0_4px_12px_rgba(0_0_0_0.04)]"
            >
              <AccordionTrigger className="hover:no-underline py-3">
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <Search className="size-4 text-muted-foreground" />
                  SEO 关键词
                  <Badge variant="outline" className="text-[10px] ml-1">
                    {MOCK_SEO_KEYWORDS.length}
                  </Badge>
                </span>
              </AccordionTrigger>
              <AccordionContent className="pb-3">
                <div className="space-y-2">
                  {MOCK_SEO_KEYWORDS.map((kw, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2.5 rounded-lg bg-muted/30"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-sm text-foreground truncate">{kw.keyword}</div>
                        <div className="text-xs text-muted-foreground">
                          Vol: {kw.volume}
                        </div>
                      </div>
                      <Badge
                        variant={kw.rank <= 5 ? 'default' : 'outline'}
                        className="text-[10px] shrink-0 ml-2"
                      >
                        #{kw.rank}
                      </Badge>
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Pinterest Boards */}
            <AccordionItem
              value="pinterest"
              className="rounded-xl border border-border/50 bg-card px-4 shadow-[0_1px_3px_rgba(0_0_0_0.06),0_4px_12px_rgba(0_0_0_0.04)]"
            >
              <AccordionTrigger className="hover:no-underline py-3">
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <ImageIcon className="size-4 text-muted-foreground" />
                  Pinterest Boards
                  <Badge variant="outline" className="text-[10px] ml-1">
                    {MOCK_PINTEREST_BOARDS.length}
                  </Badge>
                </span>
              </AccordionTrigger>
              <AccordionContent className="pb-3">
                <div className="space-y-2">
                  {MOCK_PINTEREST_BOARDS.map((board, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2.5 rounded-lg bg-muted/30"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-foreground truncate">
                          {board.name}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {board.pins} pins · {board.impressions} impressions
                        </div>
                      </div>
                      <ExternalLink className="size-3.5 text-muted-foreground shrink-0 ml-2" />
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Community Groups */}
            <AccordionItem
              value="community"
              className="rounded-xl border border-border/50 bg-card px-4 shadow-[0_1px_3px_rgba(0_0_0_0.06),0_4px_12px_rgba(0_0_0_0.04)]"
            >
              <AccordionTrigger className="hover:no-underline py-3">
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <MessageCircle className="size-4 text-muted-foreground" />
                  Community Groups
                  <Badge variant="outline" className="text-[10px] ml-1">
                    {MOCK_COMMUNITY_GROUPS.length}
                  </Badge>
                </span>
              </AccordionTrigger>
              <AccordionContent className="pb-3">
                <div className="space-y-2">
                  {MOCK_COMMUNITY_GROUPS.map((group, idx) => (
                    <Link
                      key={idx}
                      to="/community"
                      className="flex items-center justify-between p-2.5 rounded-lg hover:bg-muted/50 transition-colors group"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium text-foreground truncate">
                          {group.name}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {group.platform} · {group.members.toLocaleString()} members
                        </div>
                      </div>
                      <ChevronRight className="size-4 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
                    </Link>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </motion.div>
      </div>

      {/* Add Milestone Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle>添加节点</DialogTitle>
            <DialogDescription>
              为「{campaign.name}」时间轴添加新节点。
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddMilestone} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="ms-title">标题</Label>
              <Input
                id="ms-title"
                placeholder="例如：视频已发布"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ms-date">日期</Label>
              <Input
                id="ms-date"
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ms-assignee">负责人</Label>
              <Input
                id="ms-assignee"
                placeholder="例如：Sarah Chen"
                value={newAssignee}
                onChange={(e) => setNewAssignee(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                取消
              </Button>
              <Button type="submit">
                <Plus className="size-3.5 mr-1.5" />
                添加节点
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ---- Sub-components ---- */

function StatItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-muted/30">
      <div className="size-8 rounded-md bg-muted flex items-center justify-center shrink-0">
        <Icon className="size-4 text-muted-foreground" />
      </div>
      <div className="min-w-0">
        <div className="text-lg font-semibold tabular-nums text-foreground leading-tight">
          {value}
        </div>
        <div className="text-[11px] text-muted-foreground leading-tight">{label}</div>
      </div>
    </div>
  );
}

function DetailBubble({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-muted/40 p-2.5">
      <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-0.5">
        {label}
      </div>
      <div className="text-sm text-foreground">{value}</div>
    </div>
  );
}
