import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Star,
  Globe,
  Users,
  TrendingUp,
  DollarSign,
  Target,
  BarChart3,
  Repeat,
  Heart,
  MapPin,
  Calendar,
  PlayCircle,
  ExternalLink,
  Flame,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Image } from '@/components/ui/image';
import { cn } from '@/lib/utils';
import { MOCK_INFLUENCERS, type IInfluencer } from '@/data/influencers';

/* ─── Collaboration History Mock ─── */
interface ICollabHistory {
  id: string;
  productName: string;
  productImage: string;
  videoId: string;
  videoThumb: string;
  campaignName: string;
  date: string;
  views: number;
  gmv: number;
  roi: number;
}

const MOCK_COLLAB_HISTORY: ICollabHistory[] = [
  {
    id: 'ch1',
    productName: 'Castle Playset',
    productImage: '/spark/app/app_179d6bpa4vv/runtime/api/v1/storage/object/bucket_aadki567lgslu_static/static%2Faadki52yszmfu_ve_miaoda',
    videoId: 'v1',
    videoThumb: '/spark/app/app_179d6bpa4vv/runtime/api/v1/storage/object/bucket_aadki567lgslu_static/static%2Faadki523huids_ve_miaoda',
    campaignName: 'Summer Collection',
    date: '2026 May',
    views: 184000,
    gmv: 4200,
    roi: 4.8,
  },
  {
    id: 'ch2',
    productName: 'Music Table',
    productImage: '/spark/app/app_179d6bpa4vv/runtime/api/v1/storage/object/bucket_aadki567lgslu_static/static%2Faadki5z4uigrw_ve_miaoda',
    videoId: 'v2',
    videoThumb: '/spark/app/app_179d6bpa4vv/runtime/api/v1/storage/object/bucket_aadki567lgslu_static/static%2Faadki5zyfrcpu_ve_miaoda',
    campaignName: 'Back to School',
    date: '2026 July',
    views: 256000,
    gmv: 6100,
    roi: 5.2,
  },
  {
    id: 'ch3',
    productName: 'Cloud Piano',
    productImage: '/spark/app/app_179d6bpa4vv/runtime/api/v1/storage/object/bucket_aadki567lgslu_static/static%2Faadki5zyfrcpu_ve_miaoda',
    videoId: 'v3',
    videoThumb: '/spark/app/app_179d6bpa4vv/runtime/api/v1/storage/object/bucket_aadki567lgslu_static/static%2Faadki52yszmfu_ve_miaoda',
    campaignName: 'Holiday Prep',
    date: '2026 August',
    views: 128000,
    gmv: 3400,
    roi: 3.9,
  },
];

/* ─── Helpers ─── */
function formatFollowers(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return String(n);
}

function formatMoney(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  return `$${n}`;
}

function formatViews(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

const PLATFORM_COLORS: Record<string, string> = {
  TikTok: 'bg-foreground text-background',
  Instagram: 'bg-primary text-primary-foreground',
  YouTube: 'bg-destructive text-destructive-foreground',
  Pinterest: 'bg-warning text-warning-foreground',
};

const PIPELINE_LABELS: Record<IInfluencer['pipelineStatus'], { label: string; variant: 'default' | 'secondary' | 'outline' }> = {
  sampling: { label: 'Sampling', variant: 'secondary' },
  shooting: { label: 'Shooting', variant: 'default' },
  published: { label: 'Published', variant: 'default' },
  completed: { label: 'Completed', variant: 'outline' },
};

/* ─── Stars ─── */
function StarRating({ rating }: { rating: number }) {
  const full = Math.floor(rating);
  const hasHalf = rating - full >= 0.3;
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={cn(
            'size-4',
            i < full
              ? 'fill-warning text-warning'
              : i === full && hasHalf
                ? 'fill-warning/40 text-warning'
                : 'text-border',
          )}
        />
      ))}
      <span className="ml-1 text-sm font-medium tabular-nums text-foreground">{rating.toFixed(1)}</span>
    </div>
  );
}

/* ─── KPI Card ─── */
function KpiCard({
  icon: Icon,
  label,
  value,
  delay,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      <Card className="rounded-xl border-border/50">
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-2">
            <div className="size-8 rounded-lg bg-primary/8 flex items-center justify-center">
              <Icon className="size-4 text-primary" />
            </div>
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</span>
          </div>
          <p className="text-3xl font-semibold tabular-nums tracking-tight text-foreground">{value}</p>
        </CardContent>
      </Card>
    </motion.div>
  );
}

/* ─── Main Component ─── */
export default function InfluencerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const influencer = MOCK_INFLUENCERS.find((inf) => inf.id === id);

  if (!influencer) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-lg font-medium text-foreground">未找到该达人</p>
          <Button variant="outline" onClick={() => navigate('/influencers')}>
            <ArrowLeft className="size-4 mr-2" />
            返回红人管理
          </Button>
        </div>
      </div>
    );
  }

  const avgEngagement = 4.2; // mock

  return (
    <div className="min-h-screen bg-background">
      <main className="max-w-[1600px] mx-auto px-4 md:px-6 py-6 md:py-8 space-y-8">
        {/* Back button */}
        <motion.div
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/influencers')}
            className="text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4 mr-1.5" />
            返回红人管理
          </Button>
        </motion.div>

        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-2xl border border-border/50 bg-card p-6 md:p-8"
        >
          <div className="flex flex-col sm:flex-row items-start gap-6">
            {/* Avatar */}
            <div className="size-20 md:size-24 rounded-full overflow-hidden ring-4 ring-background shadow-md shrink-0">
              <Image
                src={influencer.avatarUrl}
                alt={influencer.name}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0 space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground">
                  {influencer.name}
                </h1>
                <Badge variant={PIPELINE_LABELS[influencer.pipelineStatus].variant} className="text-xs">
                  {PIPELINE_LABELS[influencer.pipelineStatus].label}
                </Badge>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                <span className={cn('px-2 py-0.5 rounded-md text-xs font-medium', PLATFORM_COLORS[influencer.platform] ?? 'bg-muted text-foreground')}>
                  {influencer.platform}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="size-3.5" />
                  {influencer.country}
                </span>
                <span className="flex items-center gap-1">
                  <Target className="size-3.5" />
                  {influencer.niche}
                </span>
                <span className="flex items-center gap-1">
                  <Users className="size-3.5" />
                  {formatFollowers(influencer.followers)} followers
                </span>
              </div>

              <StarRating rating={influencer.rating} />

              {/* Tags */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {influencer.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-lg bg-secondary text-xs font-medium text-secondary-foreground"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Heat Score */}
            <div className="shrink-0 flex flex-col items-center gap-1 px-5 py-4 rounded-xl bg-muted/50 border border-border/30">
              <Flame className="size-5 text-warning" />
              <span className="text-3xl font-bold tabular-nums text-foreground">{influencer.heatScore}</span>
              <span className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">热度</span>
            </div>
          </div>
        </motion.div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard icon={DollarSign} label="累计 GMV" value={formatMoney(influencer.gmv)} delay={0.05} />
          <KpiCard icon={TrendingUp} label="ROI" value={`${influencer.roi}x`} delay={0.1} />
          <KpiCard icon={Repeat} label="合作次数" value={String(influencer.collaborationCount)} delay={0.15} />
          <KpiCard icon={Heart} label="Avg. Engagement" value={`${avgEngagement}%`} delay={0.2} />
        </div>

        {/* Collaboration History Timeline */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="size-9 rounded-lg bg-primary/8 flex items-center justify-center">
              <BarChart3 className="size-4 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-foreground tracking-tight">合作历史</h2>
              <p className="text-sm text-muted-foreground">Past campaigns and video performance</p>
            </div>
          </div>

          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-[23px] top-2 bottom-2 w-px bg-border" />

            <div className="space-y-0">
              {MOCK_COLLAB_HISTORY.map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.4, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                  className="relative flex gap-5 pb-8 last:pb-0"
                >
                  {/* Timeline dot */}
                  <div className="relative z-10 shrink-0 mt-1">
                    <div className="size-[48px] rounded-xl overflow-hidden ring-2 ring-background shadow-sm border border-border/40">
                      <Image
                        src={item.productImage}
                        alt={item.productName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  {/* Content card */}
                  <div className="flex-1 min-w-0 rounded-xl border border-border/50 bg-card p-5 hover:shadow-md hover:border-border transition-all duration-200">
                    <div className="flex flex-col sm:flex-row gap-4">
                      {/* Video thumbnail */}
                      <Link
                        to={`/videos/${item.videoId}`}
                        className="relative group shrink-0 w-full sm:w-[160px] h-[100px] rounded-lg overflow-hidden bg-muted"
                      >
                        <Image
                          src={item.videoThumb}
                          alt={`${item.productName} video`}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-foreground/20 group-hover:bg-foreground/30 flex items-center justify-center transition-colors">
                          <div className="size-10 rounded-full bg-background/90 flex items-center justify-center group-hover:scale-110 transition-transform">
                            <PlayCircle className="size-5 text-foreground ml-0.5" />
                          </div>
                        </div>
                      </Link>

                      {/* Details */}
                      <div className="flex-1 min-w-0 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="text-base font-semibold text-foreground truncate">{item.productName}</h3>
                            <p className="text-sm text-muted-foreground">{item.campaignName}</p>
                          </div>
                          <span className="shrink-0 text-xs text-muted-foreground flex items-center gap-1">
                            <Calendar className="size-3" />
                            {item.date}
                          </span>
                        </div>

                        {/* Data summary */}
                        <div className="flex flex-wrap items-center gap-4 text-sm">
                          <span className="flex items-center gap-1.5 text-muted-foreground">
                            <BarChart3 className="size-3.5" />
                            <span className="font-medium text-foreground tabular-nums">{formatViews(item.views)}</span>
                            views
                          </span>
                          <span className="flex items-center gap-1.5 text-muted-foreground">
                            <DollarSign className="size-3.5" />
                            <span className="font-medium text-foreground tabular-nums">{formatMoney(item.gmv)}</span>
                          </span>
                          <span className="flex items-center gap-1.5 text-muted-foreground">
                            <TrendingUp className="size-3.5" />
                            <span className="font-medium text-foreground tabular-nums">{item.roi}x</span>
                            ROI
                          </span>
                        </div>

                        <Link
                          to={`/videos/${item.videoId}`}
                          className="inline-flex items-center gap-1 text-sm text-primary font-medium hover:text-primary/80 transition-colors"
                        >
                          View Video Details
                          <ExternalLink className="size-3" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Timeline end dot */}
            <div className="absolute left-[23px] bottom-0 translate-y-2">
              <div className="size-2.5 rounded-full bg-border" />
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
