import { useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Play,
  Eye,
  Heart,
  MessageCircle,
  Bookmark,
  Share2,
  DollarSign,
  MousePointerClick,
  TrendingUp,
  Activity,
  BarChart3,
  Package,
  Camera,
  Send,
  Clock,
  Calendar,
  Globe,
  User,
  CheckCircle2,
  Circle,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

/* ─── Mock Data ─── */

const MOCK_VIDEO = {
  id: 'vid-12',
  title: 'Unboxing the Smart Fitness Watch — My 30-Day Transformation',
  platform: 'TikTok',
  creator: 'James Wilson',
  country: 'UK',
  publishDate: '2026-06-28',
  duration: '02:34',
  thumbnailAlt: 'Video thumbnail placeholder',
};

interface IMetric {
  id: string;
  label: string;
  value: string;
  change?: number;
  icon: React.ComponentType<{ className?: string }>;
}

const MOCK_METRICS: IMetric[] = [
  { id: '1', label: '播放量', value: '1.2M', change: 18.4, icon: Eye },
  { id: '2', label: '点赞数', value: '84.3K', change: 12.1, icon: Heart },
  { id: '3', label: '评论数', value: '2,847', change: 5.6, icon: MessageCircle },
  { id: '4', label: '收藏数', value: '12.1K', change: 8.9, icon: Bookmark },
  { id: '5', label: '分享数', value: '6,520', change: -2.3, icon: Share2 },
  { id: '6', label: 'GMV', value: '$18,400', change: 22.7, icon: DollarSign },
  { id: '7', label: 'CTR', value: '4.8%', change: 1.2, icon: MousePointerClick },
  { id: '8', label: 'CVR', value: '2.1%', change: 0.4, icon: TrendingUp },
  { id: '9', label: '互动率', value: '7.2%', change: 3.1, icon: Activity },
  { id: '10', label: 'ROI', value: '5.6x', change: 11.0, icon: BarChart3 },
];

interface ITimelineNode {
  id: string;
  title: string;
  date: string;
  completed: boolean;
  data?: string;
}

const MOCK_TIMELINE: ITimelineNode[] = [
  { id: 't1', title: '样品已寄出', date: '6月15日', completed: true, data: 'Tracking #US9281746' },
  { id: 't2', title: 'Content Filmed', date: 'Jun 22', completed: true, data: 'Duration 02:34' },
  { id: 't3', title: '视频已发布', date: '6月28日', completed: true, data: '发布至 TikTok' },
  { id: 't4', title: '24小时快照', date: '6月29日', completed: true, data: '180K 播放 · $2,400 GMV' },
  { id: 't5', title: '72小时快照', date: '7月1日', completed: true, data: '520K 播放 · $8,100 GMV' },
  { id: 't6', title: '7-Day Snapshot', date: 'Jul 5', completed: true, data: '960K views · $14,200 GMV' },
  { id: 't7', title: '30-Day Snapshot', date: 'Jul 28', completed: false, data: 'Projected · 2M+ views' },
];

/* ─── Page ─── */

export default function VideoDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const fadeUp = useMemo(
    () => ({
      initial: { opacity: 0, y: 16 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const },
    }),
    [],
  );

  return (
    <div className="min-h-screen bg-background">
      <main className="space-y-8 md:space-y-12">
        {/* ── Back + Header ── */}
        <section className="w-full pt-6 md:pt-8">
          <div className="max-w-[1600px] mx-auto px-4 md:px-6">
            <motion.div {...fadeUp}>
              <Button
                variant="ghost"
                size="sm"
                className="gap-1.5 text-muted-foreground hover:text-foreground -ml-2 mb-4"
                onClick={() => navigate(-1)}
              >
                <ArrowLeft className="size-4" />
                返回
              </Button>

              <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
                <div className="min-w-0">
                  <h1 className="text-xl md:text-2xl font-semibold text-foreground tracking-tight leading-snug">
                    {MOCK_VIDEO.title}
                  </h1>
                  <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <User className="size-3.5" />
                      {MOCK_VIDEO.creator}
                    </span>
                    <span className="text-border">·</span>
                    <span className="flex items-center gap-1.5">
                      <Globe className="size-3.5" />
                      {MOCK_VIDEO.platform} · {MOCK_VIDEO.country}
                    </span>
                    <span className="text-border">·</span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="size-3.5" />
                      {MOCK_VIDEO.publishDate}
                    </span>
                    <Badge variant="outline" className="text-xs">
                      {MOCK_VIDEO.duration}
                    </Badge>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground tabular-nums shrink-0">
                  ID: {id ?? MOCK_VIDEO.id}
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ── Video Player ── */}
        <section className="w-full">
          <div className="max-w-[1600px] mx-auto px-4 md:px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="relative aspect-video w-full rounded-2xl overflow-hidden bg-foreground/[0.03] border border-border/40 group cursor-pointer"
            >
              {/* Simulated thumbnail gradient */}
              <div className="absolute inset-0 bg-gradient-to-br from-muted/60 via-muted/30 to-muted/50" />

              {/* Grid pattern overlay */}
              <div
                className="absolute inset-0 opacity-[0.03]"
                style={{
                  backgroundImage:
                    'linear-gradient(rgba(0,0,0,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.15) 1px, transparent 1px)',
                  backgroundSize: '40px 40px',
                }}
              />

              {/* Play button */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="size-16 md:size-20 rounded-full bg-background/90 backdrop-blur-sm flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <Play className="size-7 md:size-8 text-foreground ml-1" fill="currentColor" />
                </div>
              </div>

              {/* Bottom bar */}
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-foreground/20 to-transparent">
                <div className="flex items-center gap-2">
                  <div className="h-1 flex-1 rounded-full bg-background/20 overflow-hidden">
                    <div className="h-full w-[35%] rounded-full bg-primary" />
                  </div>
                  <span className="text-xs text-background/80 tabular-nums font-medium">
                    {MOCK_VIDEO.duration}
                  </span>
                </div>
              </div>

              {/* Platform badge */}
              <div className="absolute top-4 left-4">
                <Badge variant="secondary" className="bg-background/80 backdrop-blur-sm text-foreground text-xs">
                  {MOCK_VIDEO.platform}
                </Badge>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ── Two Column: Metrics + Timeline ── */}
        <section className="w-full pb-12 md:pb-16">
          <div className="max-w-[1600px] mx-auto px-4 md:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8">
              {/* Left: Metrics (3/5) */}
              <motion.div
                className="lg:col-span-3 space-y-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                <h2 className="text-lg font-semibold text-foreground tracking-tight">
                  Performance Metrics
                </h2>

                {/* Metrics Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                  {MOCK_METRICS.map((metric, i) => {
                    const Icon = metric.icon;
                    return (
                      <motion.div
                        key={metric.id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: 0.3 + i * 0.04, ease: [0.16, 1, 0.3, 1] }}
                        className="rounded-xl border border-border/50 bg-card p-3.5 hover:border-border hover:shadow-sm transition-all duration-200"
                      >
                        <div className="flex items-center gap-1.5 mb-2">
                          <Icon className="size-3.5 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">{metric.label}</span>
                        </div>
                        <div className="text-lg font-semibold text-foreground tabular-nums tracking-tight">
                          {metric.value}
                        </div>
                        {metric.change !== undefined && (
                          <div
                            className={cn(
                              'text-[11px] mt-1 tabular-nums font-medium',
                              metric.change >= 0 ? 'text-success' : 'text-destructive',
                            )}
                          >
                            {metric.change >= 0 ? '↑' : '↓'} {Math.abs(metric.change)}%
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>

                {/* Performance Summary Card */}
                <div className="rounded-xl border border-border/50 bg-card p-5">
                  <h3 className="text-sm font-semibold text-foreground mb-3">表现概览</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <SummaryBlock
                      icon={Eye}
                      label="互动率"
                      value="7.2%"
                      description="高于平台平均 (3.1%)"
                      tone="positive"
                    />
                    <SummaryBlock
                      icon={DollarSign}
                      label="单次获取成本"
                      value="$4.20"
                      description="低于目标 ($6.00)"
                      tone="positive"
                    />
                    <SummaryBlock
                      icon={TrendingUp}
                      label="传播系数"
                      value="2.8"
                      description="自然传播倍率"
                      tone="neutral"
                    />
                  </div>
                </div>

                {/* Product association */}
                <div className="rounded-xl border border-border/50 bg-card p-5">
                  <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                    <Package className="size-4" />
                    关联产品
                  </h3>
                  <div className="flex items-center gap-4">
                    <div className="size-14 rounded-lg bg-muted/60 flex items-center justify-center shrink-0">
                      <Package className="size-5 text-muted-foreground" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground truncate">Smart Fitness Watch</p>
                      <p className="text-xs text-muted-foreground mt-0.5">Wearables · $79.99</p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate('/products/3')}
                      className="shrink-0 text-xs"
                    >
                      查看产品
                    </Button>
                  </div>
                </div>
              </motion.div>

              {/* Right: Timeline (2/5) */}
              <motion.div
                className="lg:col-span-2"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              >
                <h2 className="text-lg font-semibold text-foreground tracking-tight mb-6">
                  发布时间线
                </h2>

                <div className="rounded-xl border border-border/50 bg-card p-5">
                  <div className="space-y-0">
                    {MOCK_TIMELINE.map((node, idx) => {
                      const Icon = getNodeIcon(node.title);
                      return (
                        <div key={node.id} className="relative flex gap-3.5">
                          {/* Vertical connector */}
                          {idx < MOCK_TIMELINE.length - 1 && (
                            <div
                              className={cn(
                                'absolute left-[11px] top-6 w-px h-[calc(100%-8px)]',
                                node.completed ? 'bg-success/30' : 'bg-border',
                              )}
                            />
                          )}

                          {/* Node icon */}
                          <div className="relative z-10 mt-0.5 shrink-0">
                            {node.completed ? (
                              <div className="size-[22px] rounded-full bg-success/10 flex items-center justify-center">
                                <CheckCircle2 className="size-[14px] text-success" />
                              </div>
                            ) : (
                              <div className="size-[22px] rounded-full border-2 border-border flex items-center justify-center">
                                <Circle className="size-[10px] text-muted-foreground/40" />
                              </div>
                            )}
                          </div>

                          {/* Content */}
                          <div className="pb-6 min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p
                                className={cn(
                                  'text-sm font-medium',
                                  node.completed ? 'text-foreground' : 'text-muted-foreground',
                                )}
                              >
                                {node.title}
                              </p>
                              <span className="text-[11px] text-muted-foreground tabular-nums shrink-0">
                                {node.date}
                              </span>
                            </div>
                            {node.data && (
                              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                                {node.data}
                              </p>
                            )}

                            {/* Mini progress indicator for data snapshots */}
                            {node.completed && node.data?.includes('views') && (
                              <div className="mt-2 flex items-center gap-2">
                                <div className="flex-1 h-1 rounded-full bg-muted overflow-hidden">
                                  <div
                                    className="h-full rounded-full bg-primary/60"
                                    style={{
                                      width: `${Math.min(
                                        (extractNumber(node.data) / 2000000) * 100,
                                        100,
                                      )}%`,
                                    }}
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Timeline footer */}
                  <div className="mt-2 pt-4 border-t border-border/40 flex items-center gap-2 text-xs text-muted-foreground">
                    <Clock className="size-3.5" />
                    <span>Next update: Jul 28, 2026</span>
                  </div>
                </div>

                {/* Creator card */}
                <div className="mt-5 rounded-xl border border-border/50 bg-card p-5">
                  <h3 className="text-sm font-semibold text-foreground mb-3">Creator</h3>
                  <div className="flex items-center gap-3">
                    <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <span className="text-sm font-semibold text-primary">JW</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground">{MOCK_VIDEO.creator}</p>
                      <p className="text-xs text-muted-foreground">
                        {MOCK_VIDEO.platform} · {MOCK_VIDEO.country} · 567K followers
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate('/influencers/3')}
                      className="shrink-0 text-xs"
                    >
                      Profile
                    </Button>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

/* ─── Helpers ─── */

function getNodeIcon(title: string): React.ComponentType<{ className?: string }> {
  if (title.includes('Shipped') || title.includes('Sample')) return Package;
  if (title.includes('Filmed') || title.includes('Shot')) return Camera;
  if (title.includes('Published') || title.includes('Posted')) return Send;
  return Clock;
}

function extractNumber(str: string): number {
  const match = str.match(/([\d,.]+)\s*K/i);
  if (match) return parseFloat(match[1].replace(',', '')) * 1000;
  const matchM = str.match(/([\d,.]+)\s*M/i);
  if (matchM) return parseFloat(matchM[1].replace(',', '')) * 1000000;
  const plain = str.match(/([\d,]+)/);
  return plain ? parseInt(plain[1].replace(',', ''), 10) : 0;
}

function SummaryBlock({
  icon: Icon,
  label,
  value,
  description,
  tone,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  description: string;
  tone: 'positive' | 'negative' | 'neutral';
}) {
  return (
    <div className="rounded-lg border border-border/40 p-3">
      <div className="flex items-center gap-1.5 mb-1.5">
        <Icon className="size-3.5 text-muted-foreground" />
        <span className="text-[11px] text-muted-foreground">{label}</span>
      </div>
      <p className="text-base font-semibold text-foreground tabular-nums">{value}</p>
      <p
        className={cn(
          'text-[11px] mt-1',
          tone === 'positive' ? 'text-success' : tone === 'negative' ? 'text-destructive' : 'text-muted-foreground',
        )}
      >
        {description}
      </p>
    </div>
  );
}
