import { memo, useMemo, useState } from 'react';
import { useParams, useNavigate, NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Users,
  PlayCircle,
  TrendingUp,
  Calendar,
  Globe,
  Eye,
  DollarSign,
  BarChart3,
  ExternalLink,
  CheckCircle2,
  Circle,
  Star,
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Image } from '@/components/ui/image';
import { MOCK_PRODUCTS } from '@/data/products';
import { cn } from '@/lib/utils';
import { avatarImages } from '@lark-apaas/client-toolkit-lite';

/* ──────── Inline mock data for product detail ──────── */

interface ICollaborator {
  id: string;
  name: string;
  avatarUrl: string;
  platform: string;
  country: string;
  gmv: number;
  videos: number;
}

interface IVideo {
  id: string;
  title: string;
  thumbnailUrl: string;
  views: string;
  likes: string;
  gmv: number;
  date: string;
  creator: string;
}

interface ISalesPoint {
  month: string;
  revenue: number;
  units: number;
}

interface ICampaignNode {
  id: string;
  name: string;
  date: string;
  role: string;
  completed: boolean;
}

const MOCK_COLLABORATORS: ICollaborator[] = [
  { id: 'c1', name: 'Emily Chen', avatarUrl: avatarImages.avatarImg1, platform: 'TikTok', country: 'US', gmv: 15200, videos: 6 },
  { id: 'c2', name: 'Sofia Martinez', avatarUrl: avatarImages.avatarImg3, platform: 'Instagram', country: 'ES', gmv: 8700, videos: 3 },
  { id: 'c3', name: 'James Wilson', avatarUrl: avatarImages.avatarImg7, platform: 'YouTube', country: 'UK', gmv: 23400, videos: 8 },
  { id: 'c4', name: 'Aiko Tanaka', avatarUrl: avatarImages.avatarImg2, platform: 'TikTok', country: 'JP', gmv: 11300, videos: 4 },
];

const MOCK_VIDEOS: IVideo[] = [
  { id: 'v1', title: 'Best NC Headphones for Travel 2026', thumbnailUrl: '/spark/app/app_179d6bpa4vv/runtime/api/v1/storage/object/bucket_aadki567lgslu_static/static%2Faadki52yszmfu_ve_miaoda', views: '1.2M', likes: '89K', gmv: 8400, date: 'Jul 8, 2026', creator: 'Emily Chen' },
  { id: 'v2', title: 'Unboxing & Sound Test Review', thumbnailUrl: '/spark/app/app_179d6bpa4vv/runtime/api/v1/storage/object/bucket_aadki567lgslu_static/static%2Faadki52yszmfu_ve_miaoda', views: '640K', likes: '42K', gmv: 5200, date: 'Jun 22, 2026', creator: 'James Wilson' },
  { id: 'v3', title: 'Summer Essentials: Audio Gear', thumbnailUrl: '/spark/app/app_179d6bpa4vv/runtime/api/v1/storage/object/bucket_aadki567lgslu_static/static%2Faadki52yszmfu_ve_miaoda', views: '380K', likes: '28K', gmv: 3100, date: 'Jun 10, 2026', creator: 'Sofia Martinez' },
];

const MOCK_SALES_TREND: ISalesPoint[] = [
  { month: 'Jan', revenue: 4200, units: 28 },
  { month: 'Feb', revenue: 6800, units: 45 },
  { month: 'Mar', revenue: 9100, units: 61 },
  { month: 'Apr', revenue: 12500, units: 83 },
  { month: 'May', revenue: 15800, units: 105 },
  { month: 'Jun', revenue: 18200, units: 121 },
  { month: 'Jul', revenue: 22400, units: 149 },
];

const MOCK_CAMPAIGNS: ICampaignNode[] = [
  { id: 'cmp1', name: "Valentine's Day", date: 'Feb 14, 2026', role: 'Featured Product', completed: true },
  { id: 'cmp2', name: "Mother's Day", date: 'May 11, 2026', role: 'Gift Recommendation', completed: true },
  { id: 'cmp3', name: 'Prime Day', date: 'Jul 10, 2026', role: 'Hero Product', completed: false },
  { id: 'cmp4', name: 'Back To School', date: 'Aug 15, 2026', role: 'Tech Essential', completed: false },
];

const MOCK_SEO_KEYWORDS = [
  { keyword: 'best noise cancelling headphones', volume: '49.5K', difficulty: 'High', rank: 12 },
  { keyword: 'wireless headphones 2026', volume: '33.1K', difficulty: 'Medium', rank: 8 },
  { keyword: 'travel headphones review', volume: '18.2K', difficulty: 'Low', rank: 3 },
  { keyword: 'affordable ANC headphones', volume: '14.8K', difficulty: 'Medium', rank: 15 },
];

/* ──────── Helpers ──────── */

function formatCurrency(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  return `$${n}`;
}

function formatImpressions(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

/* ──────── Main Component ──────── */

export default memo(function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const product = useMemo(
    () => MOCK_PRODUCTS.find((p) => p.id === id) ?? MOCK_PRODUCTS[0],
    [id],
  );

  const maxRevenue = useMemo(
    () => Math.max(...MOCK_SALES_TREND.map((p) => p.revenue)),
    [],
  );

  return (
    <div className="max-w-[1600px] mx-auto px-4 md:px-6 py-6 space-y-6">
      {/* Breadcrumb / Back */}
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(-1)}
          className="gap-1.5 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          返回
        </Button>
        <span className="text-muted-foreground text-sm">/</span>
        <NavLink
          to="/products"
          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          产品中心
        </NavLink>
        <span className="text-muted-foreground text-sm">/</span>
        <span className="text-sm font-medium text-foreground truncate">{product.name}</span>
      </div>

      {/* Product Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col md:flex-row gap-6 items-start"
      >
        {/* Product Image */}
        <div className="w-full md:w-[280px] shrink-0 aspect-square rounded-2xl overflow-hidden border border-border/40 bg-card shadow-[0_1px_3px_rgba(0_0_0_0.06),0_4px_12px_rgba(0_0_0_0.04)]">
          <Image
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Product Info */}
        <div className="flex-1 min-w-0 space-y-4">
          <div>
            <Badge variant="outline" className="mb-2 text-xs">{product.category}</Badge>
            <h1 className="text-2xl md:text-3xl font-semibold text-foreground tracking-tight">
              {product.name}
            </h1>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <MetricCard
              icon={DollarSign}
              label="累计 GMV"
              value={formatCurrency(product.totalGmv)}
              trend="+18.5%"
              positive
            />
            <MetricCard
              icon={Eye}
              label="曝光量"
              value={formatImpressions(product.totalImpressions)}
              trend="+24.2%"
              positive
            />
            <MetricCard
              icon={Users}
              label="合作达人"
              value={String(product.influencerCount)}
              trend="+6"
              positive
            />
            <MetricCard
              icon={BarChart3}
              label="平均 ROI"
              value="4.2x"
              trend="+0.8"
              positive
            />
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="bg-muted/50 p-1 rounded-xl">
          <TabsTrigger value="overview" className="rounded-lg text-xs md:text-sm">概览</TabsTrigger>
          <TabsTrigger value="influencers" className="rounded-lg text-xs md:text-sm">合作达人</TabsTrigger>
          <TabsTrigger value="videos" className="rounded-lg text-xs md:text-sm">合作视频</TabsTrigger>
          <TabsTrigger value="performance" className="rounded-lg text-xs md:text-sm">销售图表</TabsTrigger>
          <TabsTrigger value="seo" className="rounded-lg text-xs md:text-sm hidden md:inline-flex">SEO</TabsTrigger>
          <TabsTrigger value="campaigns" className="rounded-lg text-xs md:text-sm hidden md:inline-flex">活动时间线</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Product Details */}
            <Card className="lg:col-span-2 border-border/40 shadow-[0_1px_3px_rgba(0_0_0_0.06),0_4px_12px_rgba(0_0_0_0.04)]">
              <CardHeader>
                <CardTitle className="text-base font-semibold">产品详情</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <DetailRow label="Product Name" value={product.name} />
                  <DetailRow label="Category" value={product.category} />
                  <DetailRow label="SKU" value={`SKU-${product.id.padStart(4, '0')}`} />
                  <DetailRow label="Status" value="Active" />
                  <DetailRow label="Launch Date" value="Jan 15, 2026" />
                  <DetailRow label="Price Point" value="$89.99" />
                </div>
                <div className="pt-4 border-t border-border/40">
                  <h4 className="text-sm font-medium text-foreground mb-2">Description</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Premium wireless noise-cancelling headphones featuring adaptive ANC technology,
                    40-hour battery life, and studio-quality audio. Designed for travel, work, and
                    everyday listening with ultra-comfortable memory foam ear cushions.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Right: Quick Stats */}
            <div className="space-y-4">
              <Card className="border-border/40 shadow-[0_1px_3px_rgba(0_0_0_0.06),0_4px_12px_rgba(0_0_0_0.04)]">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold">Engagement</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <EngagementRow icon={Heart} label="Avg. Likes" value="52.3K" />
                  <EngagementRow icon={MessageCircle} label="Avg. Comments" value="1.8K" />
                  <EngagementRow icon={Share2} label="Avg. Shares" value="4.2K" />
                  <EngagementRow icon={Bookmark} label="Avg. Saves" value="8.7K" />
                </CardContent>
              </Card>

              <Card className="border-border/40 shadow-[0_1px_3px_rgba(0_0_0_0.06),0_4px_12px_rgba(0_0_0_0.04)]">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold">Top Markets</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2.5">
                  <MarketRow country="🇺🇸" name="United States" share={42} />
                  <MarketRow country="🇬🇧" name="United Kingdom" share={21} />
                  <MarketRow country="🇩🇪" name="Germany" share={15} />
                  <MarketRow country="🇯🇵" name="Japan" share={12} />
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Influencers Tab */}
        <TabsContent value="influencers">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {MOCK_COLLABORATORS.map((collab, i) => (
              <motion.div
                key={collab.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
              >
                <Card className="border-border/40 shadow-[0_1px_3px_rgba(0_0_0_0.06),0_4px_12px_rgba(0_0_0_0.04)] hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 cursor-pointer">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="size-12 rounded-full overflow-hidden shrink-0 ring-2 ring-border/30">
                        <Image src={collab.avatarUrl} alt={collab.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-sm text-foreground truncate">{collab.name}</span>
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-5 shrink-0">{collab.platform}</Badge>
                        </div>
                        <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                          <Globe className="size-3" />
                          <span>{collab.country}</span>
                          <span className="text-border">·</span>
                          <span>{collab.videos} videos</span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 pt-3 border-t border-border/40 flex items-center justify-between">
                      <div>
                        <span className="text-xs text-muted-foreground">GMV Generated</span>
                        <div className="text-lg font-semibold text-foreground tabular-nums">{formatCurrency(collab.gmv)}</div>
                      </div>
                      <NavLink
                        to={`/influencers/${collab.id}`}
                        className="text-xs text-primary font-medium flex items-center gap-1 hover:underline"
                        onClick={(e) => e.stopPropagation()}
                      >
                        View Profile <ExternalLink className="size-3" />
                      </NavLink>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </TabsContent>

        {/* Videos Tab */}
        <TabsContent value="videos">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {MOCK_VIDEOS.map((video, i) => (
              <motion.div
                key={video.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.06 }}
              >
                <NavLink to={`/videos/${video.id}`}>
                  <Card className="border-border/40 shadow-[0_1px_3px_rgba(0_0_0_0.06),0_4px_12px_rgba(0_0_0_0.04)] hover:-translate-y-1 hover:shadow-md transition-all duration-200 overflow-hidden group">
                    {/* Thumbnail */}
                    <div className="relative aspect-video bg-muted overflow-hidden">
                      <Image src={video.thumbnailUrl} alt={video.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      <div className="absolute inset-0 flex items-center justify-center bg-foreground/20 opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="size-12 rounded-full bg-background/90 flex items-center justify-center shadow-lg">
                          <PlayCircle className="size-6 text-primary" />
                        </div>
                      </div>
                    </div>
                    <CardContent className="p-4 space-y-2">
                      <h3 className="text-sm font-medium text-foreground line-clamp-2 leading-snug">{video.title}</h3>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{video.creator}</span>
                        <span className="text-border">·</span>
                        <span>{video.date}</span>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground pt-1">
                        <span className="flex items-center gap-1"><Eye className="size-3" />{video.views}</span>
                        <span className="flex items-center gap-1"><Heart className="size-3" />{video.likes}</span>
                        <span className="flex items-center gap-1 text-foreground font-medium tabular-nums">{formatCurrency(video.gmv)}</span>
                      </div>
                    </CardContent>
                  </Card>
                </NavLink>
              </motion.div>
            ))}
          </div>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2 border-border/40 shadow-[0_1px_3px_rgba(0_0_0_0.06),0_4px_12px_rgba(0_0_0_0.04)]">
              <CardHeader>
                <CardTitle className="text-base font-semibold">Revenue Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <SimpleLineChart data={MOCK_SALES_TREND} maxValue={maxRevenue} />
              </CardContent>
            </Card>

            <Card className="border-border/40 shadow-[0_1px_3px_rgba(0_0_0_0.06),0_4px_12px_rgba(0_0_0_0.04)]">
              <CardHeader>
                <CardTitle className="text-base font-semibold">Monthly Breakdown</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {MOCK_SALES_TREND.map((point) => (
                  <div key={point.month} className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground w-10">{point.month}</span>
                    <div className="flex-1 mx-3 h-1.5 rounded-full bg-secondary overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-500"
                        style={{ width: `${(point.revenue / maxRevenue) * 100}%` }}
                      />
                    </div>
                    <span className="font-medium tabular-nums text-foreground w-16 text-right">
                      {formatCurrency(point.revenue)}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* SEO Tab */}
        <TabsContent value="seo">
          <Card className="border-border/40 shadow-[0_1px_3px_rgba(0_0_0_0.06),0_4px_12px_rgba(0_0_0_0.04)]">
            <CardHeader>
              <CardTitle className="text-base font-semibold">Keyword Rankings</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="w-full overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border/40">
                      <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Keyword</th>
                      <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Search Volume</th>
                      <th className="text-left px-5 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Difficulty</th>
                      <th className="text-right px-5 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">Current Rank</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MOCK_SEO_KEYWORDS.map((kw) => (
                      <tr key={kw.keyword} className="border-b border-border/20 hover:bg-muted/30 transition-colors">
                        <td className="px-5 py-3.5 font-medium text-foreground">{kw.keyword}</td>
                        <td className="px-5 py-3.5 text-muted-foreground tabular-nums">{kw.volume}</td>
                        <td className="px-5 py-3.5">
                          <Badge
                            variant={kw.difficulty === 'High' ? 'destructive' : kw.difficulty === 'Medium' ? 'secondary' : 'outline'}
                            className="text-[10px] px-1.5 py-0 h-5"
                          >
                            {kw.difficulty}
                          </Badge>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <span className={cn(
                            'font-semibold tabular-nums',
                            kw.rank <= 5 ? 'text-success' : kw.rank <= 10 ? 'text-primary' : 'text-muted-foreground',
                          )}>
                            #{kw.rank}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Campaigns Tab */}
        <TabsContent value="campaigns">
          <Card className="border-border/40 shadow-[0_1px_3px_rgba(0_0_0_0.06),0_4px_12px_rgba(0_0_0_0.04)]">
            <CardHeader>
              <CardTitle className="text-base font-semibold">活动时间线</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-0">
                {MOCK_CAMPAIGNS.map((node, idx) => (
                  <div key={node.id} className="relative flex gap-4 pb-6">
                    {/* Vertical line */}
                    {idx < MOCK_CAMPAIGNS.length - 1 && (
                      <div className="absolute left-[9px] top-6 h-full w-px bg-border" />
                    )}
                    {/* Dot */}
                    <div className="relative z-10 mt-0.5 shrink-0">
                      {node.completed ? (
                        <CheckCircle2 className="size-[18px] text-success" />
                      ) : (
                        <Circle className="size-[18px] text-muted-foreground" />
                      )}
                    </div>
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className={cn(
                          'text-sm font-medium',
                          node.completed ? 'text-foreground' : 'text-muted-foreground',
                        )}>
                          {node.name}
                        </span>
                        <Badge variant={node.completed ? 'outline' : 'secondary'} className="text-[10px] px-1.5 py-0 h-5 shrink-0">
                          {node.completed ? 'Completed' : 'Upcoming'}
                        </Badge>
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                        <Calendar className="size-3" />
                        <span>{node.date}</span>
                        <span className="text-border">·</span>
                        <span>{node.role}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
});

/* ──────── Sub-components ──────── */

function MetricCard({ icon: Icon, label, value, trend, positive }: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  trend: string;
  positive: boolean;
}) {
  return (
    <div className="rounded-xl border border-border/40 bg-card p-4 shadow-[0_1px_3px_rgba(0_0_0_0.06),0_4px_12px_rgba(0_0_0_0.04)]">
      <div className="flex items-center gap-2 mb-2">
        <Icon className="size-4 text-muted-foreground" />
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <div className="text-xl font-semibold text-foreground tabular-nums">{value}</div>
      <div className={cn(
        'text-xs mt-1 font-medium flex items-center gap-0.5',
        positive ? 'text-success' : 'text-destructive',
      )}>
        <TrendingUp className="size-3" />
        {trend}
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="text-xs text-muted-foreground">{label}</span>
      <p className="text-sm font-medium text-foreground mt-0.5">{value}</p>
    </div>
  );
}

function EngagementRow({ icon: Icon, label, value }: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Icon className="size-3.5 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">{label}</span>
      </div>
      <span className="text-sm font-medium text-foreground tabular-nums">{value}</span>
    </div>
  );
}

function MarketRow({ country, name, share }: { country: string; name: string; share: number }) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-base">{country}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-foreground truncate">{name}</span>
          <span className="text-xs text-muted-foreground tabular-nums shrink-0">{share}%</span>
        </div>
        <div className="h-1 rounded-full bg-secondary overflow-hidden">
          <div className="h-full rounded-full bg-primary" style={{ width: `${share}%` }} />
        </div>
      </div>
    </div>
  );
}

function SimpleLineChart({ data, maxValue }: { data: ISalesPoint[]; maxValue: number }) {
  const chartHeight = 200;
  const padding = { top: 20, right: 20, bottom: 30, left: 50 };
  const width = 600;
  const innerWidth = width - padding.left - padding.right;
  const innerHeight = chartHeight - padding.top - padding.bottom;

  const points = data.map((d, i) => ({
    x: padding.left + (i / (data.length - 1)) * innerWidth,
    y: padding.top + innerHeight - (d.revenue / maxValue) * innerHeight,
    ...d,
  }));

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${padding.top + innerHeight} L ${points[0].x} ${padding.top + innerHeight} Z`;

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  return (
    <div className="relative w-full" style={{ aspectRatio: `${width}/${chartHeight}` }}>
      <svg
        viewBox={`0 0 ${width} ${chartHeight}`}
        className="w-full h-full"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = padding.top + innerHeight * (1 - ratio);
          return (
            <g key={ratio}>
              <line
                x1={padding.left}
                y1={y}
                x2={padding.left + innerWidth}
                y2={y}
                stroke="var(--border)"
                strokeWidth="1"
                strokeDasharray={ratio === 0 ? '0' : '4 4'}
              />
              <text
                x={padding.left - 8}
                y={y + 4}
                textAnchor="end"
                className="text-[10px] fill-muted-foreground"
              >
                {formatCurrency(Math.round(maxValue * ratio))}
              </text>
            </g>
          );
        })}

        {/* Area fill */}
        <defs>
          <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.15" />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#areaGradient)" />

        {/* Line */}
        <path d={linePath} fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

        {/* Data points */}
        {points.map((p, i) => (
          <g key={p.month}>
            <circle
              cx={p.x}
              cy={p.y}
              r={hoveredIdx === i ? 6 : 4}
              fill="var(--primary)"
              stroke="var(--background)"
              strokeWidth="2"
              className="cursor-pointer transition-all"
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
            />
            {/* X-axis labels */}
            <text
              x={p.x}
              y={padding.top + innerHeight + 20}
              textAnchor="middle"
              className="text-[10px] fill-muted-foreground"
            >
              {p.month}
            </text>
          </g>
        ))}

        {/* Tooltip */}
        {hoveredIdx !== null && points[hoveredIdx] && (
          <g>
            <rect
              x={points[hoveredIdx].x - 40}
              y={points[hoveredIdx].y - 36}
              width="80"
              height="24"
              rx="6"
              fill="var(--foreground)"
              opacity="0.9"
            />
            <text
              x={points[hoveredIdx].x}
              y={points[hoveredIdx].y - 20}
              textAnchor="middle"
              className="text-[11px] fill-background font-medium"
            >
              {formatCurrency(points[hoveredIdx].revenue)}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
