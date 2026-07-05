import { useState, useMemo, memo } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  Eye,
  DollarSign,
  Users,
  Target,
  Video,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  MOCK_ANALYTICS_KPIS,
  MOCK_ANALYTICS_TRENDS,
} from '@/data/analytics';
import { cn } from '@/lib/utils';

const TIME_RANGES = ['本周', '本月', '本季度', '本年'] as const;
type TimeRange = (typeof TIME_RANGES)[number];

interface IExtendedKpi {
  id: string;
  label: string;
  value: string;
  change: number;
  icon: React.ComponentType<{ className?: string }>;
}

const EXTENDED_KPIS: IExtendedKpi[] = [
  ...MOCK_ANALYTICS_KPIS.map((k) => {
    let icon = Eye;
    if (k.label.includes('GMV')) icon = DollarSign;
    if (k.label.includes('Influencer')) icon = Users;
    return { ...k, icon };
  }),
  { id: '4', label: 'ROI', value: '4.2x', change: 5.7, icon: Target },
  { id: '5', label: '已发布视频', value: '248', change: 18.2, icon: Video },
  { id: '6', label: '履约率', value: '87%', change: 3.1, icon: CheckCircle2 },
  { id: '7', label: '回传率', value: '72%', change: -4.8, icon: RotateCcw },
];

interface ICountryData {
  name: string;
  value: number;
  colorClass: string;
}

const COUNTRY_DATA: ICountryData[] = [
  { name: '美国', value: 42, colorClass: 'text-chart-1' },
  { name: '英国', value: 18, colorClass: 'text-chart-2' },
  { name: '德国', value: 15, colorClass: 'text-chart-3' },
  { name: '西班牙', value: 12, colorClass: 'text-chart-4' },
  { name: '其他', value: 13, colorClass: 'text-chart-5' },
];

interface IProductRank {
  name: string;
  gmv: number;
  maxGmv: number;
}

const PRODUCT_RANKS: IProductRank[] = [
  { name: 'Smart Fitness Watch', gmv: 156800, maxGmv: 156800 },
  { name: 'Wireless NC Headphones', gmv: 128500, maxGmv: 156800 },
  { name: 'Portable Skin Serum', gmv: 89200, maxGmv: 156800 },
  { name: 'Ceramic Coffee Mugs', gmv: 45600, maxGmv: 156800 },
  { name: 'LED Desk Lamp', gmv: 32100, maxGmv: 156800 },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] as const } },
};

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState<TimeRange>('本月');

  const trendPoints = MOCK_ANALYTICS_TRENDS;

  // SVG chart dimensions
  const chartW = 700;
  const chartH = 220;
  const padL = 50;
  const padR = 20;
  const padT = 20;
  const padB = 36;

  const impressionsData = useMemo(
    () =>
      trendPoints.map((p) => ({
        date: p.date,
        value: p.impressions,
      })),
    [trendPoints],
  );

  const gmvData = useMemo(
    () =>
      trendPoints.map((p) => ({
        date: p.date,
        value: p.gmv,
      })),
    [trendPoints],
  );

  const maxImpressions = Math.max(...impressionsData.map((d) => d.value));
  const maxGmv = Math.max(...gmvData.map((d) => d.value));

  const toSvgCoords = (data: { date: string; value: number }[], maxVal: number) => {
    const innerW = chartW - padL - padR;
    const innerH = chartH - padT - padB;
    return data.map((d, i) => ({
      x: padL + (i / Math.max(data.length - 1, 1)) * innerW,
      y: padT + innerH - (d.value / maxVal) * innerH,
      ...d,
    }));
  };

  const impCoords = toSvgCoords(impressionsData, maxImpressions * 1.15);
  const gmvCoords = toSvgCoords(gmvData, maxGmv * 1.15);

  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);

  // Pie chart calculations
  const totalCountry = COUNTRY_DATA.reduce((s, d) => s + d.value, 0);
  let cumulativeAngle = 0;
  const pieSlices = COUNTRY_DATA.map((d) => {
    const angle = (d.value / totalCountry) * 360;
    const startAngle = cumulativeAngle;
    cumulativeAngle += angle;
    return { ...d, startAngle, angle };
  });

  function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number): string {
    const rad = (a: number) => ((a - 90) * Math.PI) / 180;
    const x1 = cx + r * Math.cos(rad(startAngle));
    const y1 = cy + r * Math.sin(rad(startAngle));
    const x2 = cx + r * Math.cos(rad(endAngle));
    const y2 = cy + r * Math.sin(rad(endAngle));
    const largeArc = endAngle - startAngle > 180 ? 1 : 0;
    return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
  }

  function buildPath(points: { x: number; y: number }[]): string {
    if (points.length === 0) return '';
    return points
      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
      .join(' ');
  }

  function formatKpiValue(val: string): string {
    return val;
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="max-w-[1600px] mx-auto px-4 md:px-6 py-8 space-y-8">
        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-foreground tracking-tight">
              数据分析看板
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              营销效果概览与洞察
            </p>
          </div>
          {/* Time range selector */}
          <div className="flex items-center gap-1 rounded-lg bg-muted/60 p-1">
            {TIME_RANGES.map((range) => (
              <Button
                key={range}
                variant={timeRange === range ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setTimeRange(range)}
                className={cn(
                  'h-8 px-3.5 text-xs font-medium rounded-md transition-all',
                  timeRange === range
                    ? 'shadow-sm'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {range}
              </Button>
            ))}
          </div>
        </div>

        {/* KPI Cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4"
        >
          {EXTENDED_KPIS.map((kpi) => {
            const Icon = kpi.icon;
            const isPositive = kpi.change >= 0;
            return (
              <motion.div key={kpi.id} variants={itemVariants}>
                <Card className="border-border/40 bg-card rounded-xl hover:shadow-sm transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="size-8 rounded-lg bg-muted flex items-center justify-center">
                        <Icon className="size-4 text-muted-foreground" />
                      </div>
                      <span
                        className={cn(
                          'flex items-center gap-0.5 text-[11px] font-medium tabular-nums',
                          isPositive ? 'text-success' : 'text-destructive',
                        )}
                      >
                        {isPositive ? (
                          <TrendingUp className="size-3" />
                        ) : (
                          <TrendingDown className="size-3" />
                        )}
                        {Math.abs(kpi.change)}%
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mb-0.5 truncate">
                      {kpi.label}
                    </p>
                    <p className="text-xl font-semibold text-foreground tabular-nums tracking-tight">
                      {formatKpiValue(kpi.value)}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Trend Chart */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        >
          <Card className="border-border/40 rounded-xl">
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-base font-semibold text-foreground">表现趋势</h2>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full bg-chart-1" />
                    <span className="text-xs text-muted-foreground">曝光量</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="size-2.5 rounded-full bg-chart-2" />
                    <span className="text-xs text-muted-foreground">GMV</span>
                  </div>
                </div>
              </div>

              {/* SVG Chart */}
              <div className="w-full overflow-x-auto">
                <svg
                  viewBox={`0 0 ${chartW} ${chartH}`}
                  className="w-full min-w-[500px]"
                  preserveAspectRatio="xMidYMid meet"
                >
                  {/* Grid lines */}
                  {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                    const y = padT + frac * (chartH - padT - padB);
                    return (
                      <line
                        key={frac}
                        x1={padL}
                        y1={y}
                        x2={chartW - padR}
                        y2={y}
                        stroke="var(--border)"
                        strokeWidth={0.5}
                        strokeDasharray={frac === 1 ? '0' : '4 3'}
                      />
                    );
                  })}

                  {/* X axis labels */}
                  {impCoords.map((p, i) => (
                    <text
                      key={i}
                      x={p.x}
                      y={chartH - 6}
                      textAnchor="middle"
                      className="fill-muted-foreground"
                      fontSize={10}
                    >
                      {p.date}
                    </text>
                  ))}

                  {/* Impressions area fill */}
                  <path
                    d={`${buildPath(impCoords)} L ${impCoords[impCoords.length - 1]?.x ?? padL} ${chartH - padB} L ${impCoords[0]?.x ?? padL} ${chartH - padB} Z`}
                    fill="currentColor"
                    opacity={0.06}
                    className="text-chart-1"
                  />

                  {/* Impressions line */}
                  <path
                    d={buildPath(impCoords)}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-chart-1"
                  />

                  {/* GMV area fill */}
                  <path
                    d={`${buildPath(gmvCoords)} L ${gmvCoords[gmvCoords.length - 1]?.x ?? padL} ${chartH - padB} L ${gmvCoords[0]?.x ?? padL} ${chartH - padB} Z`}
                    fill="currentColor"
                    opacity={0.06}
                    className="text-chart-2"
                  />

                  {/* GMV line */}
                  <path
                    d={buildPath(gmvCoords)}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-chart-2"
                  />

                  {/* Data points - Impressions */}
                  {impCoords.map((p, i) => (
                    <circle
                      key={`imp-${i}`}
                      cx={p.x}
                      cy={p.y}
                      r={hoveredPoint === i ? 5 : 3.5}
                      fill="currentColor"
                      className="text-chart-1 transition-all"
                      onMouseEnter={() => setHoveredPoint(i)}
                      onMouseLeave={() => setHoveredPoint(null)}
                      style={{ cursor: 'pointer' }}
                    />
                  ))}

                  {/* Data points - GMV */}
                  {gmvCoords.map((p, i) => (
                    <circle
                      key={`gmv-${i}`}
                      cx={p.x}
                      cy={p.y}
                      r={hoveredPoint === i ? 5 : 3.5}
                      fill="currentColor"
                      className="text-chart-2 transition-all"
                      onMouseEnter={() => setHoveredPoint(i)}
                      onMouseLeave={() => setHoveredPoint(null)}
                      style={{ cursor: 'pointer' }}
                    />
                  ))}

                  {/* Hover tooltip */}
                  {hoveredPoint !== null && impCoords[hoveredPoint] && (
                    <g>
                      <line
                        x1={impCoords[hoveredPoint].x}
                        y1={padT}
                        x2={impCoords[hoveredPoint].x}
                        y2={chartH - padB}
                        stroke="var(--border)"
                        strokeWidth={1}
                        strokeDasharray="3 3"
                      />
                      <rect
                        x={Math.min(impCoords[hoveredPoint].x - 70, chartW - padR - 140)}
                        y={padT - 4}
                        width={140}
                        height={50}
                        rx={8}
                        fill="var(--card)"
                        stroke="var(--border)"
                        strokeWidth={0.5}
                      />
                      <text
                        x={Math.min(impCoords[hoveredPoint].x, chartW - padR - 70)}
                        y={padT + 14}
                        textAnchor="middle"
                        fontSize={10}
                        className="fill-muted-foreground"
                      >
                        {impCoords[hoveredPoint].date}
                      </text>
                      <text
                        x={Math.min(impCoords[hoveredPoint].x, chartW - padR - 70)}
                        y={padT + 28}
                        textAnchor="middle"
                        fontSize={10}
                        className="fill-chart-1"
                        fontWeight={600}
                      >
                        {((impCoords[hoveredPoint].value || 0) / 1000).toFixed(0)}K impressions
                      </text>
                      <text
                        x={Math.min(impCoords[hoveredPoint].x, chartW - padR - 70)}
                        y={padT + 42}
                        textAnchor="middle"
                        fontSize={10}
                        className="fill-chart-2"
                        fontWeight={600}
                      >
                        ${((gmvCoords[hoveredPoint]?.value || 0) / 1000).toFixed(1)}K GMV
                      </text>
                    </g>
                  )}
                </svg>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Bottom row: Pie + Bar */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-5"
        >
          {/* Country Distribution Pie */}
          <motion.div variants={itemVariants}>
            <Card className="border-border/40 rounded-xl h-full">
              <CardContent className="p-5">
                <h3 className="text-base font-semibold text-foreground mb-5">
                  国家分布
                </h3>
                <div className="flex items-center gap-6">
                  <svg viewBox="0 0 200 200" className="size-36 shrink-0">
                    {pieSlices.map((slice) => (
                      <path
                        key={slice.name}
                        d={describeArc(
                          100,
                          100,
                          80,
                          slice.startAngle,
                          slice.startAngle + slice.angle,
                        )}
                        fill="currentColor"
                        className={slice.colorClass}
                        opacity={0.85}
                        stroke="var(--card)"
                        strokeWidth={2}
                      />
                    ))}
                    {/* Center circle for donut effect */}
                    <circle cx={100} cy={100} r={48} fill="var(--card)" />
                    <text
                      x={100}
                      y={96}
                      textAnchor="middle"
                      fontSize={20}
                      fontWeight={600}
                      className="fill-foreground"
                    >
                      {COUNTRY_DATA.length}
                    </text>
                    <text
                      x={100}
                      y={112}
                      textAnchor="middle"
                      fontSize={9}
                      className="fill-muted-foreground"
                    >
                      Countries
                    </text>
                  </svg>
                  <div className="space-y-2.5 flex-1 min-w-0">
                    {COUNTRY_DATA.map((c) => (
                      <div key={c.name} className="flex items-center gap-2 text-sm">
                        <span className={cn('size-2.5 rounded-full shrink-0 bg-current', c.colorClass)} />
                        <span className="truncate text-foreground/90 flex-1">{c.name}</span>
                        <span className="shrink-0 text-xs font-medium tabular-nums text-muted-foreground">
                          {c.value}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Product Performance Bar Chart */}
          <motion.div variants={itemVariants} className="lg:col-span-2">
            <Card className="border-border/40 rounded-xl h-full">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-base font-semibold text-foreground">
                    Product Performance
                  </h3>
                  <Badge variant="outline" className="text-xs">
                    by GMV
                  </Badge>
                </div>
                <div className="space-y-4">
                  {PRODUCT_RANKS.map((product, i) => {
                    const pct = (product.gmv / product.maxGmv) * 100;
                    return (
                      <div key={product.name} className="group">
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="size-5 rounded-md bg-muted flex items-center justify-center text-[10px] font-semibold text-muted-foreground shrink-0">
                              {i + 1}
                            </span>
                            <span className="text-sm text-foreground truncate">{product.name}</span>
                          </div>
                          <span className="text-sm font-medium tabular-nums text-foreground shrink-0 ml-3">
                            ${((product.gmv) / 1000).toFixed(1)}K
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            whileInView={{ width: `${pct}%` }}
                            viewport={{ once: true }}
                            transition={{
                              duration: 0.8,
                              delay: i * 0.08,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            className={cn(
                              'h-full rounded-full',
                              i === 0 && 'bg-chart-1',
                              i === 1 && 'bg-chart-2',
                              i === 2 && 'bg-chart-3',
                              i === 3 && 'bg-chart-4',
                              i === 4 && 'bg-chart-5',
                            )}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
}
