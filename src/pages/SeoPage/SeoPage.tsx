import { useState, useMemo, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Globe,
  TrendingUp,
  ArrowUpRight,
  Image as ImageIcon,
  Heart,
  Pin,
  FileText,
  Sparkles,
  Square,
  Upload,
  ExternalLink,
  Tag,
  Eye,
  BarChart3,
  Hash,
  BookOpen,
  X,
  Check,
  AlertCircle,
} from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Image } from '@/components/ui/image';
import { MOCK_PRODUCTS, type IProduct } from '@/data/products';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { UniversalLink } from '@lark-apaas/client-toolkit-lite';

// ── Mock SEO data ──

interface ISeoKeyword {
  id: string;
  keyword: string;
  searchVolume: number;
  difficulty: number;
  ranking: number | null;
  refUrl: string;
}

interface IPinterestBoard {
  id: string;
  name: string;
  pinCount: number;
  followers: number;
  impressions: number;
}

interface IBlogArticle {
  id: string;
  title: string;
  description: string;
  keywords: string[];
  status: 'draft' | 'published' | 'review';
}

const MOCK_SEO_KEYWORDS: ISeoKeyword[] = [
  { id: 'k1', keyword: 'noise cancelling headphones 2026', searchVolume: 14800, difficulty: 62, ranking: 3, refUrl: 'https://www.rtings.com/headphones' },
  { id: 'k2', keyword: 'best wireless headphones under $100', searchVolume: 22100, difficulty: 78, ranking: 7, refUrl: 'https://www.soundguys.com' },
  { id: 'k3', keyword: 'portable skincare routine travel', searchVolume: 8900, difficulty: 45, ranking: null, refUrl: 'https://www.allure.com' },
  { id: 'k4', keyword: 'fitness watch for women', searchVolume: 12400, difficulty: 56, ranking: 5, refUrl: 'https://www.wired.com' },
  { id: 'k5', keyword: 'ceramic coffee mug aesthetic', searchVolume: 6700, difficulty: 32, ranking: 1, refUrl: 'https://www.architecturaldigest.com' },
];

const MOCK_PINTEREST_BOARDS: IPinterestBoard[] = [
  { id: 'pb1', name: 'Minimalist Tech Essentials', pinCount: 24, followers: 1280, impressions: 45200 },
  { id: 'pb2', name: 'Self-Care & Skincare Routine', pinCount: 18, followers: 3450, impressions: 89100 },
  { id: 'pb3', name: 'Home Office Aesthetics', pinCount: 31, followers: 2100, impressions: 67800 },
  { id: 'pb4', name: 'Fitness & Wellness Gear', pinCount: 15, followers: 890, impressions: 23400 },
];

const MOCK_BLOG_ARTICLES: IBlogArticle[] = [
  { id: 'b1', title: '10 Best Noise-Cancelling Headphones for Remote Work in 2026', description: 'A comprehensive guide comparing the top ANC headphones for productivity and focus.', keywords: ['headphones', 'remote work', 'ANC'], status: 'published' },
  { id: 'b2', title: 'The Ultimate Travel Skincare Routine: Pack Light, Glow Bright', description: 'How to maintain your skin barrier while traveling with minimal product weight.', keywords: ['skincare', 'travel', 'portable'], status: 'draft' },
  { id: 'b3', title: 'Smart Watches That Actually Improve Your Fitness Journey', description: 'Data-driven review of fitness trackers that deliver measurable health outcomes.', keywords: ['fitness', 'smartwatch', 'health'], status: 'review' },
];

function formatNumber(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}K`;
  return String(n);
}

function getDifficultyColor(d: number): string {
  if (d >= 70) return 'text-destructive';
  if (d >= 50) return 'text-warning';
  return 'text-success';
}

function getDifficultyLabel(d: number): string {
  if (d >= 70) return '难';
  if (d >= 50) return '中等';
  return '简单';
}

function getDifficultyBarColor(d: number): string {
  if (d >= 70) return 'bg-destructive';
  if (d >= 50) return 'bg-warning';
  return 'bg-success';
}

function getStatusConfig(status: IBlogArticle['status']) {
  switch (status) {
    case 'published': return { label: '已发布', variant: 'outline' as const, icon: Check };
    case 'draft': return { label: '草稿', variant: 'secondary' as const, icon: FileText };
    case 'review': return { label: '审核中', variant: 'default' as const, icon: Eye };
  }
}

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const } },
};

export default function SeoPage() {
  const [selectedProductId, setSelectedProductId] = useState<string>(MOCK_PRODUCTS[0]?.id ?? 'all');
  const [blogContent, setBlogContent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [screenshots, setScreenshots] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const generateIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const selectedProduct = useMemo(
    () => MOCK_PRODUCTS.find((p) => p.id === selectedProductId) ?? null,
    [selectedProductId],
  );

  const handleScreenshotUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((file) => {
      const url = URL.createObjectURL(file);
      setScreenshots((prev) => [...prev, url]);
    });
    toast.success('截图已上传');
    e.target.value = '';
  }, []);

  const removeScreenshot = useCallback((index: number) => {
    setScreenshots((prev) => {
      const next = [...prev];
      URL.revokeObjectURL(next[index]);
      next.splice(index, 1);
      return next;
    });
  }, []);

  const handleAiGenerate = useCallback(() => {
    if (isGenerating) {
      // Stop generation
      if (generateIntervalRef.current) {
        clearInterval(generateIntervalRef.current);
        generateIntervalRef.current = null;
      }
      setIsGenerating(false);
      return;
    }

    setIsGenerating(true);
    setBlogContent('');
    setShowPreview(false);

    const sampleContent = `## The Complete Guide to ${selectedProduct?.name ?? 'Premium Products'} in 2026

When it comes to finding the perfect product, quality and performance matter most. In this comprehensive guide, we break down everything you need to know.

### Why This Product Stands Out

The **${selectedProduct?.name ?? 'featured product'}** has quickly become a favorite among discerning consumers. With its thoughtful design and premium materials, it delivers an experience that exceeds expectations.

#### Key Features

- **Premium Build Quality** — Crafted with attention to every detail
- **Versatile Performance** — Suitable for multiple use cases
- **Sustainable Design** — Eco-friendly materials and packaging

### What Real Users Say

Early adopters have praised the product's reliability and ease of use. With over ${selectedProduct ? formatNumber(selectedProduct.influencerCount) : '30'} influencer partnerships, the word-of-mouth momentum is strong.

### Final Verdict

If you're looking for a product that combines aesthetics with functionality, this is a top contender for 2026.

---
*Generated by AI · Review before publishing*
`;

    let charIndex = 0;
    const chunkSize = 8;
    generateIntervalRef.current = setInterval(() => {
      charIndex += chunkSize;
      if (charIndex >= sampleContent.length) {
        setBlogContent(sampleContent);
        setIsGenerating(false);
        setShowPreview(true);
        if (generateIntervalRef.current) {
          clearInterval(generateIntervalRef.current);
          generateIntervalRef.current = null;
        }
        toast.success('Blog 文章已生成');
      } else {
        setBlogContent(sampleContent.slice(0, charIndex));
      }
    }, 20);
  }, [isGenerating, selectedProduct]);

  return (
    <div className="min-h-screen bg-background">
      <main className="space-y-8 md:space-y-12">
        {/* Page Header + Product Selector */}
        <section className="w-full pt-8 pb-2">
          <div className="max-w-[1600px] mx-auto px-4 md:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-semibold text-foreground tracking-tight">
                  SEO 优化系统
                </h1>
                <p className="text-sm text-muted-foreground mt-1">
                  关键词、Pinterest 画板和 Blog 内容 — 一站式管理
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground shrink-0">产品</span>
                <Select value={selectedProductId} onValueChange={setSelectedProductId}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="选择产品" />
                  </SelectTrigger>
                  <SelectContent>
                    {MOCK_PRODUCTS.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Product context bar */}
            {selectedProduct && (
              <motion.div
                key={selectedProduct.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="mt-5 flex items-center gap-4 p-4 rounded-xl border border-border/50 bg-card"
              >
                <div className="size-14 rounded-lg overflow-hidden bg-muted shrink-0">
                  <Image
                    src={selectedProduct.imageUrl}
                    alt={selectedProduct.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{selectedProduct.name}</p>
                  <p className="text-xs text-muted-foreground">{selectedProduct.category}</p>
                </div>
                <div className="hidden sm:flex items-center gap-6 text-sm">
                  <div className="text-center">
                    <p className="text-lg font-semibold tabular-nums text-foreground">
                      ${formatNumber(selectedProduct.totalGmv)}
                    </p>
                    <p className="text-xs text-muted-foreground">GMV</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-semibold tabular-nums text-foreground">
                      {formatNumber(selectedProduct.totalImpressions)}
                    </p>
                    <p className="text-xs text-muted-foreground">Impressions</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-semibold tabular-nums text-foreground">
                      {selectedProduct.influencerCount}
                    </p>
                    <p className="text-xs text-muted-foreground">Creators</p>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </section>

        {/* Three Column Layout */}
        <section className="w-full pb-12">
          <div className="max-w-[1600px] mx-auto px-4 md:px-6">
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

              {/* ─── Column 1: Google SEO ─── */}
              <motion.div variants={fadeUp} initial="hidden" animate="show">
                <Card className="rounded-xl border-border/50">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="size-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Globe className="size-4 text-primary" />
                      </div>
                      <CardTitle className="text-base font-semibold">Google SEO</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Keywords Table */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                          关键词
                        </span>
                        <Badge variant="outline" className="text-xs">
                          {MOCK_SEO_KEYWORDS.length} 个跟踪中
                        </Badge>
                      </div>

                      <div className="space-y-2">
                        {MOCK_SEO_KEYWORDS.map((kw) => (
                          <div
                            key={kw.id}
                            className="rounded-lg border border-border/40 p-3 hover:border-border transition-colors"
                          >
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <span className="text-sm font-medium text-foreground leading-snug">
                                {kw.keyword}
                              </span>
                              {kw.ranking !== null && (
                                <span className={cn(
                                  'shrink-0 text-xs font-bold tabular-nums px-1.5 py-0.5 rounded',
                                  kw.ranking <= 3
                                    ? 'bg-success/10 text-success'
                                    : kw.ranking <= 10
                                    ? 'bg-primary/10 text-primary'
                                    : 'bg-muted text-muted-foreground',
                                )}>
                                  #{kw.ranking}
                                </span>
                              )}
                              {kw.ranking === null && (
                                <span className="shrink-0 text-xs text-muted-foreground px-1.5 py-0.5">
                                  —
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Search className="size-3" />
                                {formatNumber(kw.searchVolume)}/mo
                              </span>
                              <span className="flex items-center gap-1">
                                <BarChart3 className="size-3" />
                                <span className={getDifficultyColor(kw.difficulty)}>
                                  {getDifficultyLabel(kw.difficulty)}
                                </span>
                              </span>
                            </div>
                            {/* Difficulty bar */}
                            <div className="mt-2 w-full h-1 rounded-full bg-muted overflow-hidden">
                              <div
                                className={cn('h-full rounded-full transition-all duration-700', getDifficultyBarColor(kw.difficulty))}
                                style={{ width: `${kw.difficulty}%` }}
                              />
                            </div>
                            {kw.refUrl && (
                              <UniversalLink
                                to={kw.refUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-2 inline-flex items-center gap-1 text-[11px] text-primary hover:text-primary/80 transition-colors"
                              >
                                Reference
                                <ExternalLink className="size-3" />
                              </UniversalLink>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Screenshot Upload */}
                    <div className="pt-3 border-t border-border/40">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                          排名截图
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs gap-1.5"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <Upload className="size-3" />
                          上传截图
                        </Button>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          multiple
                          className="hidden"
                          onChange={handleScreenshotUpload}
                        />
                      </div>
                      {screenshots.length > 0 && (
                        <div className="grid grid-cols-2 gap-2">
                          {screenshots.map((url, i) => (
                            <div key={i} className="relative group rounded-lg overflow-hidden border border-border/40 aspect-video">
                              <Image
                                src={url}
                                alt={`Screenshot ${i + 1}`}
                                className="w-full h-full object-cover"
                              />
                              <button
                                onClick={() => removeScreenshot(i)}
                                className="!absolute top-1 right-1 size-5 rounded-full bg-foreground/70 text-background flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"
                              >
                                <X className="size-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                      {screenshots.length === 0 && (
                        <div
                          onClick={() => fileInputRef.current?.click()}
                          className="rounded-lg border border-dashed border-border/60 p-6 flex flex-col items-center gap-2 cursor-pointer hover:border-primary/40 hover:bg-primary/[0.02] transition-all"
                        >
                          <ImageIcon className="size-6 text-muted-foreground/50" />
                          <span className="text-xs text-muted-foreground">
                            Drop screenshots or click to upload
                          </span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* ─── Column 2: Pinterest ─── */}
              <motion.div
                variants={fadeUp}
                initial="hidden"
                animate="show"
                transition={{ delay: 0.08 }}
              >
                <Card className="rounded-xl border-border/50">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="size-8 rounded-lg bg-destructive/10 flex items-center justify-center">
                        <Pin className="size-4 text-destructive" />
                      </div>
                      <CardTitle className="text-base font-semibold">Pinterest</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Summary */}
                    <div className="grid grid-cols-3 gap-2">
                      <div className="rounded-lg bg-muted/60 p-3 text-center">
                        <p className="text-lg font-semibold tabular-nums text-foreground">
                          {MOCK_PINTEREST_BOARDS.reduce((s, b) => s + b.pinCount, 0)}
                        </p>
                        <p className="text-[11px] text-muted-foreground">Total Pins</p>
                      </div>
                      <div className="rounded-lg bg-muted/60 p-3 text-center">
                        <p className="text-lg font-semibold tabular-nums text-foreground">
                          {formatNumber(MOCK_PINTEREST_BOARDS.reduce((s, b) => s + b.followers, 0))}
                        </p>
                        <p className="text-[11px] text-muted-foreground">Followers</p>
                      </div>
                      <div className="rounded-lg bg-muted/60 p-3 text-center">
                        <p className="text-lg font-semibold tabular-nums text-foreground">
                          {formatNumber(MOCK_PINTEREST_BOARDS.reduce((s, b) => s + b.impressions, 0))}
                        </p>
                        <p className="text-[11px] text-muted-foreground">Impressions</p>
                      </div>
                    </div>

                    {/* Board List */}
                    <div className="space-y-2">
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Boards
                      </span>
                      {MOCK_PINTEREST_BOARDS.map((board) => (
                        <div
                          key={board.id}
                          className="rounded-lg border border-border/40 p-3 hover:border-border hover:shadow-xs transition-all group"
                        >
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <div className="size-7 rounded-md bg-destructive/8 flex items-center justify-center shrink-0">
                                <Pin className="size-3 text-destructive" />
                              </div>
                              <span className="text-sm font-medium text-foreground truncate">
                                {board.name}
                              </span>
                            </div>
                            <ArrowUpRight className="size-3.5 text-muted-foreground/50 group-hover:text-primary transition-colors shrink-0" />
                          </div>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <ImageIcon className="size-3" />
                              {board.pinCount} pins
                            </span>
                            <span className="flex items-center gap-1">
                              <Heart className="size-3" />
                              {formatNumber(board.followers)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Eye className="size-3" />
                              {formatNumber(board.impressions)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Performance Insight */}
                    <div className="rounded-lg bg-muted/40 border border-border/30 p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <TrendingUp className="size-3.5 text-success" />
                        <span className="text-xs font-medium text-foreground">Performance Insight</span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Top-performing board &ldquo;{MOCK_PINTEREST_BOARDS.sort((a, b) => b.impressions - a.impressions)[0].name}&rdquo; drives {formatNumber(MOCK_PINTEREST_BOARDS[0].impressions)} impressions monthly. Consider increasing pin frequency.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* ─── Column 3: Blog Content ─── */}
              <motion.div
                variants={fadeUp}
                initial="hidden"
                animate="show"
                transition={{ delay: 0.16 }}
              >
                <Card className="rounded-xl border-border/50">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="size-8 rounded-lg bg-chart-2/10 flex items-center justify-center">
                          <BookOpen className="size-4 text-chart-2" />
                        </div>
                        <CardTitle className="text-base font-semibold">Blog 内容</CardTitle>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant={showPreview ? 'outline' : 'ghost'}
                          size="sm"
                          className="h-7 text-xs"
                          onClick={() => setShowPreview(!showPreview)}
                        >
                          {showPreview ? '编辑' : '预览'}
                        </Button>
                        <Button
                          size="sm"
                          className="h-7 text-xs gap-1.5"
                          onClick={handleAiGenerate}
                          variant={isGenerating ? 'destructive' : 'default'}
                        >
                          {isGenerating ? (
                            <>
                              <Square className="size-3" />
                              Stop
                            </>
                          ) : (
                            <>
                              <Sparkles className="size-3" />
                              AI 生成
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Article List */}
                    <div className="space-y-2">
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Articles
                      </span>
                      {MOCK_BLOG_ARTICLES.map((article) => {
                        const statusConfig = getStatusConfig(article.status);
                        const StatusIcon = statusConfig.icon;
                        return (
                          <div
                            key={article.id}
                            className="rounded-lg border border-border/40 p-3 hover:border-border hover:shadow-xs transition-all cursor-pointer"
                          >
                            <div className="flex items-start justify-between gap-2 mb-1.5">
                              <span className="text-sm font-medium text-foreground leading-snug line-clamp-2">
                                {article.title}
                              </span>
                              <Badge variant={statusConfig.variant} className="shrink-0 text-[10px] h-4 px-1.5 gap-1">
                                <StatusIcon className="size-2.5" />
                                {statusConfig.label}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                              {article.description}
                            </p>
                            <div className="flex flex-wrap gap-1">
                              {article.keywords.map((kw) => (
                                <span
                                  key={kw}
                                  className="inline-flex items-center gap-0.5 text-[10px] text-muted-foreground bg-muted/60 rounded px-1.5 py-0.5"
                                >
                                  <Hash className="size-2" />
                                  {kw}
                                </span>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* AI Editor */}
                    <div className="pt-3 border-t border-border/40 space-y-3">
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        {showPreview ? '预览' : '编辑器'}
                      </span>

                      {!showPreview ? (
                        <Textarea
                          value={blogContent}
                          onChange={(e) => setBlogContent(e.target.value)}
                          placeholder="开始写作或使用 AI 生成根据你选择的产品和关键词创建内容..."
                          className="min-h-[220px] text-sm font-mono leading-relaxed resize-none"
                        />
                      ) : (
                        <div className="min-h-[220px] rounded-lg border border-border/40 p-4 prose prose-sm max-w-none overflow-y-auto">
                          {blogContent ? (
                            <div
                              className="text-sm text-foreground leading-relaxed [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:mt-4 [&_h2]:mb-2 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:mt-3 [&_h3]:mb-1.5 [&_h4]:text-sm [&_h4]:font-semibold [&_h4]:mt-2 [&_h4]:mb-1 [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1 [&_hr]:my-4 [&_hr]:border-border [&_em]:text-muted-foreground"
                              dangerouslySetInnerHTML={{
                                __html: blogContent
                                  .replace(/^## (.+)$/gm, '<h2>$1</h2>')
                                  .replace(/^### (.+)$/gm, '<h3>$1</h3>')
                                  .replace(/^#### (.+)$/gm, '<h4>$1</h4>')
                                  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
                                  .replace(/\*(.+?)\*/g, '<em>$1</em>')
                                  .replace(/^- (.+)$/gm, '<li>$1</li>')
                                  .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
                                  .replace(/^---$/gm, '<hr />')
                                  .replace(/\n{2,}/g, '<br /><br />'),
                              }}
                            />
                          ) : (
                            <div className="flex flex-col items-center justify-center h-[180px] text-muted-foreground">
                              <FileText className="size-8 mb-2 opacity-30" />
                              <span className="text-xs">No content to preview</span>
                            </div>
                          )}
                        </div>
                      )}

                      {isGenerating && (
                        <div className="flex items-center gap-2 text-xs text-primary">
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                          >
                            <Sparkles className="size-3.5" />
                          </motion.div>
                          <span>Generating article content...</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
