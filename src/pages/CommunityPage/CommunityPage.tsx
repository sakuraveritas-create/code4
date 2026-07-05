import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  MessageCircle,
  Instagram,
  Facebook,
  Share2,
  Gift,
  Heart,
  Crown,
  Palette,
  Building2,
  Users,
  ArrowRight,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';

interface ICommunityCategory {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  groupCount: number;
  totalMembers: number;
  accent: string;
  iconBg: string;
}

const CATEGORIES: ICommunityCategory[] = [
  {
    id: 'tiktok',
    name: 'TikTok',
    description: '达人粉丝社群和直播群组',
    icon: MessageCircle,
    groupCount: 12,
    totalMembers: 28400,
    accent: 'text-chart-5',
    iconBg: 'bg-chart-5/10',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    description: '视觉内容分享与私信群组',
    icon: Instagram,
    groupCount: 8,
    totalMembers: 19200,
    accent: 'text-chart-4',
    iconBg: 'bg-chart-4/10',
  },
  {
    id: 'facebook',
    name: 'Facebook',
    description: '深度讨论与家长社群',
    icon: Facebook,
    groupCount: 6,
    totalMembers: 14500,
    accent: 'text-primary',
    iconBg: 'bg-primary/10',
  },
  {
    id: 'affiliate',
    name: 'Affiliate',
    description: '合作伙伴与分销商社群',
    icon: Share2,
    groupCount: 9,
    totalMembers: 4200,
    accent: 'text-success',
    iconBg: 'bg-success/10',
  },
  {
    id: 'giveaway',
    name: 'Giveaway',
    description: '抽奖与互动中心',
    icon: Gift,
    groupCount: 5,
    totalMembers: 31000,
    accent: 'text-chart-2',
    iconBg: 'bg-chart-2/10',
  },
  {
    id: 'charity',
    name: 'Charity',
    description: '公益项目与影响力社群',
    icon: Heart,
    groupCount: 3,
    totalMembers: 2800,
    accent: 'text-destructive',
    iconBg: 'bg-destructive/10',
  },
  {
    id: 'vip',
    name: 'VIP',
    description: '顶级客户与优先体验',
    icon: Crown,
    groupCount: 4,
    totalMembers: 1600,
    accent: 'text-warning',
    iconBg: 'bg-warning/10',
  },
  {
    id: 'creator',
    name: 'Creator',
    description: '达人专属合作网络',
    icon: Palette,
    groupCount: 7,
    totalMembers: 860,
    accent: 'text-chart-3',
    iconBg: 'bg-chart-3/10',
  },
  {
    id: 'brand',
    name: 'Brand',
    description: '官方品牌频道与公告',
    icon: Building2,
    groupCount: 6,
    totalMembers: 52000,
    accent: 'text-foreground',
    iconBg: 'bg-foreground/10',
  },
];

function formatMembers(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05, delayChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] as const } },
};

export default function CommunityPage() {
  const navigate = useNavigate();

  const totalGroups = CATEGORIES.reduce((sum, c) => sum + c.groupCount, 0);
  const totalMembers = CATEGORIES.reduce((sum, c) => sum + c.totalMembers, 0);

  return (
    <div className="min-h-screen bg-background">
      <main className="space-y-8 md:space-y-12">
        <section className="w-full py-8 md:py-12">
          <div className="max-w-[1600px] mx-auto px-4 md:px-6">
            {/* Header */}
            <div className="mb-8 md:mb-10">
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                <h1 className="text-2xl md:text-3xl font-semibold text-foreground tracking-tight">
                  社群中心
                </h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  跨平台和项目管理品牌的社群生态
                </p>
                <div className="mt-4 flex items-center gap-3">
                  <Badge variant="secondary" className="gap-1.5">
                    <Users className="size-3" />
                    {totalGroups} 个群组
                  </Badge>
                  <Badge variant="outline" className="gap-1.5">
                    <MessageCircle className="size-3" />
                    {formatMembers(totalMembers)} 成员
                  </Badge>
                </div>
              </motion.div>
            </div>

            {/* Category Grid */}
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.1 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5"
            >
              {CATEGORIES.map((category) => {
                const Icon = category.icon;
                return (
                  <motion.button
                    key={category.id}
                    variants={itemVariants}
                    whileHover={{ y: -4, transition: { duration: 0.2 } }}
                    onClick={() => navigate(`/community/${category.id}`)}
                    className="group relative rounded-xl border border-border/50 bg-card p-6 text-left
                      shadow-[0_1px_3px_rgba(0_0_0_0.04),0_2px_8px_rgba(0_0_0_0.02)]
                      hover:shadow-[0_4px_12px_rgba(0_0_0_0.06),0_8px_24px_rgba(0_0_0_0.04)]
                      hover:border-border transition-all duration-200 cursor-pointer
                      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className={`size-11 rounded-xl ${category.iconBg} flex items-center justify-center`}>
                        <Icon className={`size-5 ${category.accent}`} />
                      </div>
                      <ArrowRight className="size-4 text-muted-foreground/50 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                    </div>

                    <div className="mb-1 flex items-center gap-2">
                      <h3 className="text-base font-semibold text-foreground">
                        {category.name}
                      </h3>
                    </div>
                    <p className="text-sm text-muted-foreground mb-5 line-clamp-2 min-h-[2.5rem]">
                      {category.description}
                    </p>

                    <div className="pt-4 border-t border-border/40 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div>
                          <div className="text-lg font-semibold text-foreground tabular-nums">
                            {category.groupCount}
                          </div>
                          <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
                            群组
                          </div>
                        </div>
                        <div>
                          <div className="text-lg font-semibold text-foreground tabular-nums">
                            {formatMembers(category.totalMembers)}
                          </div>
                          <div className="text-[11px] uppercase tracking-wide text-muted-foreground">
                            成员
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </motion.div>
          </div>
        </section>
      </main>
    </div>
  );
}
