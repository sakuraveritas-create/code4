import { useState, useMemo, useCallback } from 'react';
import { useParams, NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Users,
  Link2,
  Copy,
  QrCode,
  MessageSquare,
  UserCheck,
  Calendar,
  Search,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';
import { toast } from 'sonner';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { copyToClipboard } from '@lark-apaas/client-toolkit-lite';
import { avatarImages } from '@lark-apaas/client-toolkit-lite';
import { cn } from '@/lib/utils';

/* ───────────────── Mock Data ───────────────── */

interface ICommunityGroup {
  id: string;
  name: string;
  memberCount: number;
  link: string;
  admin: string;
  adminAvatar: string;
  notes: string;
  lastActivity: string;
  activityCount: number;
  relatedInfluencers: { name: string; avatar: string }[];
}

interface ICommunityCategory {
  id: string;
  name: string;
  icon: string;
  description: string;
  groupCount: number;
  totalMembers: number;
  groups: ICommunityGroup[];
}

const MOCK_CATEGORIES: ICommunityCategory[] = [
  {
    id: 'tiktok',
    name: 'TikTok',
    icon: '🎵',
    description: 'TikTok creator and fan community groups',
    groupCount: 5,
    totalMembers: 12840,
    groups: [
      {
        id: 'g1',
        name: 'TikTok Creators Hub',
        memberCount: 3200,
        link: 'https://tiktok.com/community/creators-hub',
        admin: 'Sarah Chen',
        adminAvatar: avatarImages.avatarImg1,
        notes: 'Main creator engagement group. Weekly content challenges.',
        lastActivity: '2026-07-02',
        activityCount: 48,
        relatedInfluencers: [
          { name: 'Emily C.', avatar: avatarImages.avatarImg1 },
          { name: 'James W.', avatar: avatarImages.avatarImg7 },
          { name: 'Lily Z.', avatar: avatarImages.avatarImg2 },
        ],
      },
      {
        id: 'g2',
        name: 'TikTok Shop Sellers',
        memberCount: 2100,
        link: 'https://tiktok.com/community/shop-sellers',
        admin: 'Mike Ross',
        adminAvatar: avatarImages.avatarImg4,
        notes: 'Cross-border TikTok Shop operations and tips.',
        lastActivity: '2026-07-01',
        activityCount: 32,
        relatedInfluencers: [
          { name: 'Sofia M.', avatar: avatarImages.avatarImg3 },
          { name: 'Alex K.', avatar: avatarImages.avatarImg5 },
        ],
      },
      {
        id: 'g3',
        name: 'TikTok Ads Mastery',
        memberCount: 1850,
        link: 'https://tiktok.com/community/ads-mastery',
        admin: 'Emma Liu',
        adminAvatar: avatarImages.avatarImg6,
        notes: 'Paid advertising strategies and case studies.',
        lastActivity: '2026-06-30',
        activityCount: 21,
        relatedInfluencers: [
          { name: 'David P.', avatar: avatarImages.avatarImg8 },
        ],
      },
      {
        id: 'g4',
        name: 'TikTok Trend Watch',
        memberCount: 4200,
        link: 'https://tiktok.com/community/trend-watch',
        admin: 'Sarah Chen',
        adminAvatar: avatarImages.avatarImg1,
        notes: 'Daily trending sounds and hashtag alerts.',
        lastActivity: '2026-07-03',
        activityCount: 156,
        relatedInfluencers: [
          { name: 'Emily C.', avatar: avatarImages.avatarImg1 },
          { name: 'James W.', avatar: avatarImages.avatarImg7 },
        ],
      },
      {
        id: 'g5',
        name: 'TikTok Live Pros',
        memberCount: 1490,
        link: 'https://tiktok.com/community/live-pros',
        admin: 'Mike Ross',
        adminAvatar: avatarImages.avatarImg4,
        notes: 'Livestream techniques and scheduling coordination.',
        lastActivity: '2026-06-28',
        activityCount: 15,
        relatedInfluencers: [
          { name: 'Lily Z.', avatar: avatarImages.avatarImg2 },
          { name: 'Sofia M.', avatar: avatarImages.avatarImg3 },
          { name: 'Alex K.', avatar: avatarImages.avatarImg5 },
          { name: 'David P.', avatar: avatarImages.avatarImg8 },
        ],
      },
    ],
  },
  {
    id: 'instagram',
    name: 'Instagram',
    icon: '📸',
    description: 'Instagram influencer and brand community groups',
    groupCount: 3,
    totalMembers: 8520,
    groups: [
      {
        id: 'g6',
        name: 'IG Reels Creators',
        memberCount: 3400,
        link: 'https://instagram.com/community/reels-creators',
        admin: 'Emma Liu',
        adminAvatar: avatarImages.avatarImg6,
        notes: 'Reels content strategy and collaboration.',
        lastActivity: '2026-07-02',
        activityCount: 38,
        relatedInfluencers: [
          { name: 'Sofia M.', avatar: avatarImages.avatarImg3 },
          { name: 'Lily Z.', avatar: avatarImages.avatarImg2 },
        ],
      },
      {
        id: 'g7',
        name: 'IG Stories Workshop',
        memberCount: 2620,
        link: 'https://instagram.com/community/stories-workshop',
        admin: 'Sarah Chen',
        adminAvatar: avatarImages.avatarImg1,
        notes: 'Story templates and engagement tactics.',
        lastActivity: '2026-07-01',
        activityCount: 24,
        relatedInfluencers: [
          { name: 'Emily C.', avatar: avatarImages.avatarImg1 },
        ],
      },
      {
        id: 'g8',
        name: 'IG Brand Collabs',
        memberCount: 2500,
        link: 'https://instagram.com/community/brand-collabs',
        admin: 'Mike Ross',
        adminAvatar: avatarImages.avatarImg4,
        notes: 'Brand partnership matchmaking and contract tips.',
        lastActivity: '2026-06-29',
        activityCount: 12,
        relatedInfluencers: [
          { name: 'James W.', avatar: avatarImages.avatarImg7 },
          { name: 'Alex K.', avatar: avatarImages.avatarImg5 },
          { name: 'David P.', avatar: avatarImages.avatarImg8 },
        ],
      },
    ],
  },
  {
    id: 'vip',
    name: 'VIP',
    icon: '👑',
    description: 'Exclusive VIP member community groups',
    groupCount: 2,
    totalMembers: 450,
    groups: [
      {
        id: 'g9',
        name: 'VIP Inner Circle',
        memberCount: 250,
        link: 'https://community.example.com/vip-inner',
        admin: 'Sarah Chen',
        adminAvatar: avatarImages.avatarImg1,
        notes: 'Top-tier creators with $10K+ GMV. Private events.',
        lastActivity: '2026-07-03',
        activityCount: 8,
        relatedInfluencers: [
          { name: 'Emily C.', avatar: avatarImages.avatarImg1 },
          { name: 'James W.', avatar: avatarImages.avatarImg7 },
        ],
      },
      {
        id: 'g10',
        name: 'VIP Early Access',
        memberCount: 200,
        link: 'https://community.example.com/vip-early',
        admin: 'Emma Liu',
        adminAvatar: avatarImages.avatarImg6,
        notes: 'Early product access and exclusive campaign invites.',
        lastActivity: '2026-07-02',
        activityCount: 5,
        relatedInfluencers: [
          { name: 'Sofia M.', avatar: avatarImages.avatarImg3 },
          { name: 'Lily Z.', avatar: avatarImages.avatarImg2 },
          { name: 'Alex K.', avatar: avatarImages.avatarImg5 },
        ],
      },
    ],
  },
];

/* ───────────────── Page Component ───────────────── */

export default function CommunityCategoryPage() {
  const { categoryId } = useParams<{ categoryId: string }>();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const category = useMemo(
    () => MOCK_CATEGORIES.find((c) => c.id === categoryId) ?? null,
    [categoryId],
  );

  const filteredGroups = useMemo(() => {
    if (!category) return [];
    if (!searchQuery.trim()) return category.groups;
    const q = searchQuery.toLowerCase();
    return category.groups.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        g.admin.toLowerCase().includes(q) ||
        g.notes.toLowerCase().includes(q),
    );
  }, [category, searchQuery]);

  const handleCopyLink = useCallback(async (link: string) => {
    try {
      await copyToClipboard(link);
      toast.success('链接已复制');
    } catch {
      toast.error('Failed to copy link');
    }
  }, []);

  if (!category) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-[1600px] mx-auto px-4 md:px-6 py-16">
          <div className="text-center space-y-4">
            <h1 className="text-2xl font-semibold text-foreground">未找到该分类</h1>
            <p className="text-muted-foreground">你要查找的社群分类不存在。</p>
            <Button variant="outline" onClick={() => navigate('/community')}>
              <ArrowLeft className="size-4 mr-2" />
              返回社群中心
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="space-y-8 md:space-y-12">
        {/* Breadcrumb + Back */}
        <section className="w-full pt-6 md:pt-8">
          <div className="max-w-[1600px] mx-auto px-4 md:px-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
              <NavLink
                to="/community"
                className="hover:text-foreground transition-colors"
              >
                社群中心
              </NavLink>
              <ChevronRight className="size-3.5" />
              <span className="text-foreground font-medium">{category.name}</span>
            </div>

            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-foreground -ml-2 mb-4"
              onClick={() => navigate('/community')}
            >
              <ArrowLeft className="size-4 mr-1.5" />
              返回社群中心
            </Button>
          </div>
        </section>

        {/* Category Header */}
        <section className="w-full">
          <div className="max-w-[1600px] mx-auto px-4 md:px-6">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-3xl">{category.icon}</span>
                    <h1 className="text-2xl md:text-3xl font-semibold text-foreground tracking-tight">
                      {category.name}
                    </h1>
                  </div>
                  <p className="text-sm text-muted-foreground">{category.description}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-2xl font-semibold text-foreground tabular-nums">
                      {category.groupCount}
                    </div>
                    <div className="text-xs text-muted-foreground">群组</div>
                  </div>
                  <Separator orientation="vertical" className="h-10" />
                  <div className="text-right">
                    <div className="text-2xl font-semibold text-foreground tabular-nums">
                      {category.totalMembers.toLocaleString()}
                    </div>
                    <div className="text-xs text-muted-foreground">成员</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Search */}
        <section className="w-full">
          <div className="max-w-[1600px] mx-auto px-4 md:px-6">
            <div className="relative w-full max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="搜索群组..."
                className="pl-9 bg-background"
              />
            </div>
          </div>
        </section>

        {/* Group List */}
        <section className="w-full pb-12 md:pb-16">
          <div className="max-w-[1600px] mx-auto px-4 md:px-6">
            {filteredGroups.length === 0 ? (
              <div className="text-center py-16 space-y-3">
                <Users className="size-10 text-muted-foreground/40 mx-auto" />
                <p className="text-muted-foreground">未找到匹配群组</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                {filteredGroups.map((group, i) => (
                  <motion.div
                    key={group.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <Card className="border-border/50 rounded-xl hover:border-border hover:shadow-sm transition-all duration-200">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <CardTitle className="text-base font-semibold text-foreground truncate">
                              {group.name}
                            </CardTitle>
                            <div className="flex items-center gap-3 mt-1.5">
                              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Users className="size-3" />
                                {group.memberCount.toLocaleString()} 成员
                              </span>
                              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                <MessageSquare className="size-3" />
                                {group.activityCount} 次活动
                              </span>
                            </div>
                          </div>
                          <Badge variant="outline" className="shrink-0 text-xs">
                            {group.lastActivity}
                          </Badge>
                        </div>
                      </CardHeader>

                      <CardContent className="space-y-4 pt-0">
                        {/* Notes */}
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {group.notes}
                        </p>

                        <Separator className="bg-border/60" />

                        {/* Admin + QR + Link row */}
                        <div className="flex items-start gap-4">
                          {/* Admin */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1.5">
                              <UserCheck className="size-3" />
                              管理员
                            </div>
                            <div className="flex items-center gap-2 min-w-0">
                              <Avatar className="size-6 shrink-0">
                                <AvatarImage src={group.adminAvatar} alt={group.admin} />
                                <AvatarFallback className="text-[10px]">
                                  {group.admin.split(' ').map((n) => n[0]).join('')}
                                </AvatarFallback>
                              </Avatar>
                              <span className="text-sm font-medium text-foreground truncate">
                                {group.admin}
                              </span>
                            </div>
                          </div>

                          {/* QR Placeholder */}
                          <div className="shrink-0 flex flex-col items-center gap-1">
                            <div className="size-14 rounded-lg border border-border/60 bg-muted/40 flex items-center justify-center">
                              <QrCode className="size-6 text-muted-foreground/50" />
                            </div>
                            <span className="text-[10px] text-muted-foreground">二维码</span>
                          </div>
                        </div>

                        {/* Link */}
                        <div>
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1.5">
                            <Link2 className="size-3" />
                            群组链接
                          </div>
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-sm text-muted-foreground truncate flex-1">
                              {group.link}
                            </span>
                            <div className="flex items-center gap-1 shrink-0">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="size-7"
                                onClick={() => handleCopyLink(group.link)}
                                aria-label="Copy link"
                              >
                                <Copy className="size-3.5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="size-7"
                                onClick={() => {
                                  toast.info('外部链接将新窗口打开');
                                }}
                                aria-label="Open link"
                              >
                                <ExternalLink className="size-3.5" />
                              </Button>
                            </div>
                          </div>
                        </div>

                        <Separator className="bg-border/60" />

                        {/* Related Influencers */}
                        <div>
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-2">
                            <Users className="size-3" />
                            关联达人
                          </div>
                          <div className="flex items-center gap-1.5">
                            <div className="flex -space-x-2">
                              {group.relatedInfluencers.slice(0, 5).map((inf, idx) => (
                                <Avatar
                                  key={idx}
                                  className="size-7 border-2 border-background"
                                >
                                  <AvatarImage src={inf.avatar} alt={inf.name} />
                                  <AvatarFallback className="text-[9px]">
                                    {inf.name.split(' ').map((n) => n[0]).join('')}
                                  </AvatarFallback>
                                </Avatar>
                              ))}
                              {group.relatedInfluencers.length > 5 && (
                                <div className="size-7 rounded-full border-2 border-background bg-muted flex items-center justify-center text-[10px] font-medium text-muted-foreground">
                                  +{group.relatedInfluencers.length - 5}
                                </div>
                              )}
                            </div>
                            <span className="text-xs text-muted-foreground ml-1">
                              {group.relatedInfluencers.length} 位达人
                            </span>
                          </div>
                        </div>

                        {/* Last activity */}
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Calendar className="size-3" />
                          最近活动：{group.lastActivity}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
