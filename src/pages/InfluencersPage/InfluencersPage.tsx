import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search,
  Pin,
  PinOff,
  Star,
  TrendingUp,
  Flame,
  Users,
  Filter,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';

import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Image } from '@/components/ui/image';
import { cn } from '@/lib/utils';
import {
  MOCK_INFLUENCERS,
  type IInfluencer,
} from '@/data/influencers';
import { scopedStorage } from '@lark-apaas/client-toolkit-lite';
import { useCollab } from '@/components/CollaborationProvider';

const PINNED_KEY = '__imos_pinned_influencers';

type SortKey = 'heat' | 'gmv' | 'roi' | 'updated' | 'followers' | 'lastCollab';
type PlatformFilter = 'all' | 'TikTok' | 'Instagram' | 'YouTube' | 'Pinterest';
type CountryFilter = 'all' | 'US' | 'UK' | 'ES' | 'CN' | 'JP';
type PipelineFilter = 'all' | 'sampling' | 'shooting' | 'published' | 'completed';

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'heat', label: '热度评分' },
  { value: 'gmv', label: 'GMV' },
  { value: 'roi', label: 'ROI' },
  { value: 'updated', label: '最近更新' },
  { value: 'followers', label: '粉丝数' },
];

const PLATFORM_OPTIONS: { value: PlatformFilter; label: string }[] = [
  { value: 'all', label: '全部平台' },
  { value: 'TikTok', label: 'TikTok' },
  { value: 'Instagram', label: 'Instagram' },
  { value: 'YouTube', label: 'YouTube' },
  { value: 'Pinterest', label: 'Pinterest' },
];

const COUNTRY_OPTIONS: { value: CountryFilter; label: string }[] = [
  { value: 'all', label: '全部国家' },
  { value: 'US', label: 'US' },
  { value: 'UK', label: 'UK' },
  { value: 'ES', label: 'ES' },
  { value: 'CN', label: 'CN' },
  { value: 'JP', label: 'JP' },
];

const PIPELINE_OPTIONS: { value: PipelineFilter; label: string }[] = [
  { value: 'all', label: '全部状态' },
  { value: 'sampling', label: '寄样中' },
  { value: 'shooting', label: '拍摄中' },
  { value: 'published', label: '已发布' },
  { value: 'completed', label: '已完成' },
];

const PIPELINE_STAGES: IInfluencer['pipelineStatus'][] = ['sampling', 'shooting', 'published', 'completed'];

const PIPELINE_STYLES: Record<IInfluencer['pipelineStatus'], { dot: string; label: string }> = {
  sampling: { dot: 'bg-warning', label: '寄样中' },
  shooting: { dot: 'bg-primary', label: '拍摄中' },
  published: { dot: 'bg-success', label: '已发布' },
  completed: { dot: 'bg-muted-foreground', label: '已完成' },
};

function formatNumber(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
}

function formatGMV(n: number): string {
  if (n >= 1000000) return `$${(n / 1000000).toFixed(2)}M`;
  if (n >= 1000) return `$${(n / 1000).toFixed(1)}K`;
  return `$${n.toLocaleString()}`;
}

function loadPinned(): string[] {
  try {
    const raw = scopedStorage.getItem(PINNED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function savePinned(ids: string[]): void {
  try {
    scopedStorage.setItem(PINNED_KEY, JSON.stringify(ids));
  } catch {
    // silent
  }
}

export default function InfluencersPage() {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('heat');
  const [platform, setPlatform] = useState<PlatformFilter>('all');
  const [country, setCountry] = useState<CountryFilter>('all');
  const [pipeline, setPipeline] = useState<PipelineFilter>('all');
  const [pinnedIds, setPinnedIds] = useState<string[]>([]);

  useEffect(() => {
    setPinnedIds(loadPinned());
  }, []);

  const togglePin = (id: string) => {
    setPinnedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      savePinned(next);
      return next;
    });
  };

  const { influencers: sharedInfluencers, updateInfluencer } = useCollab();

  const filtered = useMemo(() => {
    let items = sharedInfluencers.filter((inf) => {
      if (keyword && !inf.name.toLowerCase().includes(keyword.toLowerCase()) &&
          !inf.tags.some((t) => t.toLowerCase().includes(keyword.toLowerCase()))) {
        return false;
      }
      if (platform !== 'all' && inf.platform !== platform) return false;
      if (country !== 'all' && inf.country !== country) return false;
      if (pipeline !== 'all' && inf.pipelineStatus !== pipeline) return false;
      return true;
    });

    items = [...items].sort((a, b) => {
      switch (sortKey) {
        case 'heat': return b.heatScore - a.heatScore;
        case 'gmv': return b.gmv - a.gmv;
        case 'roi': return b.roi - a.roi;
        case 'updated': return new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime();
        case 'followers': return b.followers - a.followers;
        default: return 0;
      }
    });

    // Pinned first
    const pinned = items.filter((i) => pinnedIds.includes(i.id));
    const unpinned = items.filter((i) => !pinnedIds.includes(i.id));
    return [...pinned, ...unpinned];
  }, [keyword, sortKey, platform, country, pipeline, pinnedIds, sharedInfluencers]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            红人库
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {sharedInfluencers.length} 位达人 · {pinnedIds.length} 个置顶
          </p>
        </div>
      </div>

      {/* Search + Filters */}
      <Card className="border-border/60">
        <CardContent className="p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            {/* Search */}
            <div className="relative flex-1 min-w-0">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="搜索名称或产品标签..."
                className="pl-9 bg-background"
              />
            </div>

            {/* Sort */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Filter className="size-3.5" />
                排序
              </span>
              <Select value={sortKey} onValueChange={(v) => setSortKey(v as SortKey)}>
                <SelectTrigger className="w-[140px] h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SORT_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Platform filter */}
            <Select value={platform} onValueChange={(v) => setPlatform(v as PlatformFilter)}>
              <SelectTrigger className="w-[140px] h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PLATFORM_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Country filter */}
            <Select value={country} onValueChange={(v) => setCountry(v as CountryFilter)}>
              <SelectTrigger className="w-[130px] h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {COUNTRY_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Pipeline filter */}
            <Select value={pipeline} onValueChange={(v) => setPipeline(v as PipelineFilter)}>
              <SelectTrigger className="w-[140px] h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PIPELINE_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Users className="size-12 text-muted-foreground/40 mb-3" />
          <h3 className="text-base font-medium text-foreground">未找到匹配的红人</h3>
          <p className="text-sm text-muted-foreground mt-1">请尝试调整筛选条件或搜索关键词。</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => {
              setKeyword('');
              setPlatform('all');
              setCountry('all');
              setPipeline('all');
            }}
          >
            清除筛选
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((inf, idx) => {
            const isPinned = pinnedIds.includes(inf.id);
            return (
              <motion.div
                key={inf.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
              >
                <Card
                  className={cn(
                    'group relative h-full border-border/60 bg-card transition-all duration-200',
                    'hover:-translate-y-0.5 hover:shadow-md hover:border-border',
                    isPinned && 'border-2 border-destructive/70',
                  )}
                >
                  {/* Pin button */}
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() => togglePin(inf.id)}
                    aria-label={isPinned ? '取消置顶' : '置顶'}
                    className="!absolute right-2 top-2 z-20 size-7 rounded-full text-muted-foreground hover:text-foreground"
                  >
                    {isPinned ? <PinOff className="size-3.5" /> : <Pin className="size-3.5" />}
                  </Button>

                  <CardContent className="p-5 space-y-4">
                    {/* Avatar + Name */}
                    <div className="flex items-center gap-3">
                      <div className="size-11 shrink-0 rounded-full overflow-hidden ring-2 ring-border">
                        <Image
                          src={inf.avatarUrl}
                          alt={inf.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-[15px] text-foreground truncate">
                          {inf.name}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground truncate">
                          <span>{inf.platform}</span>
                          <span className="text-border">·</span>
                          <span>{inf.country}</span>
                          <span className="text-border">·</span>
                          <span>{inf.niche}</span>
                        </div>
                      </div>
                    </div>

                    {/* Rating + Collab */}
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={cn(
                              'size-3',
                              i < Math.round(inf.rating)
                                ? 'fill-warning text-warning'
                                : 'text-border',
                            )}
                          />
                        ))}
                        <span className="ml-1 text-muted-foreground tabular-nums">
                          {inf.rating.toFixed(1)}
                        </span>
                      </div>
                      <span className="text-muted-foreground">
                        {inf.collaborationCount} 次合作
                      </span>
                    </div>

                    {/* GMV + ROI */}
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-lg bg-secondary/60 px-3 py-2">
                        <div className="text-[11px] text-muted-foreground flex items-center gap-1">
                          <TrendingUp className="size-3" />
                          GMV
                        </div>
                        <div className="text-sm font-semibold tabular-nums text-foreground mt-0.5">
                          {formatGMV(inf.gmv)}
                        </div>
                      </div>
                      <div className="rounded-lg bg-secondary/60 px-3 py-2">
                        <div className="text-[11px] text-muted-foreground flex items-center gap-1">
                          <Sparkles className="size-3" />
                          ROI
                        </div>
                        <div className="text-sm font-semibold tabular-nums text-foreground mt-0.5">
                          {inf.roi.toFixed(1)}x
                        </div>
                      </div>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1.5">
                      {inf.tags.slice(0, 3).map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-[11px] font-normal">
                          {tag}
                        </Badge>
                      ))}
                    </div>

                    {/* Pipeline */}
                    <div className="flex items-center gap-1.5">
                      {PIPELINE_STAGES.map((stage, i) => {
                        const active = PIPELINE_STAGES.indexOf(inf.pipelineStatus);
                        const stageIdx = PIPELINE_STAGES.indexOf(stage);
                        const isReached = stageIdx <= active;
                        const isCurrent = stageIdx === active;
                        return (
                          <div key={stage} className="flex items-center flex-1">
                            <div className="flex flex-col items-center flex-1 min-w-0">
                              <div
                                className={cn(
                                  'size-2 rounded-full transition-colors',
                                  isCurrent
                                    ? PIPELINE_STYLES[stage].dot
                                    : isReached
                                      ? 'bg-muted-foreground/40'
                                      : 'bg-border',
                                )}
                              />
                              <span
                                className={cn(
                                  'text-[10px] mt-1 truncate max-w-full',
                                  isCurrent ? 'text-foreground font-medium' : 'text-muted-foreground',
                                )}
                              >
                                {PIPELINE_STYLES[stage].label}
                              </span>
                            </div>
                            {i < PIPELINE_STAGES.length - 1 && (
                              <div
                                className={cn(
                                  'h-px flex-1 -mt-3',
                                  stageIdx < active ? 'bg-muted-foreground/40' : 'bg-border',
                                )}
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Divider + Footer */}
                    <div className="pt-3 border-t border-border/40 flex items-center justify-between">
                      <div className="text-[11px] text-muted-foreground">
                        更新于 {inf.lastUpdated}
                      </div>
                      <div className="flex items-center gap-1 text-xs font-semibold text-foreground tabular-nums">
                        <Flame className={cn(
                          'size-3.5',
                          inf.heatScore >= 90 ? 'text-destructive' : inf.heatScore >= 70 ? 'text-warning' : 'text-muted-foreground',
                        )} />
                        {inf.heatScore}
                      </div>
                    </div>

                    {/* CTA */}
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full gap-1.5 text-xs"
                      onClick={() => navigate(`/influencers/${inf.id}`)}
                    >
                      查看主页
                      <ArrowUpRight className="size-3.5" />
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
