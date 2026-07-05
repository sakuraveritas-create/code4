import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play, User, Calendar, Eye, Heart } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Image } from '@/components/ui/image';

interface IVideo {
  id: string;
  title: string;
  thumbnail: string;
  influencerName: string;
  publishDate: string;
  views: number;
  likes: number;
  platform: string;
}

const MOCK_VIDEOS: IVideo[] = [
  {
    id: 'vid-001',
    title: 'Prime Day Must-Haves: Top 5 Tech Gadgets',
    thumbnail: '/spark/app/app_179d6bpa4vv/runtime/api/v1/storage/object/bucket_aadki567lgslu_static/static%2Faadki52yszmfu_ve_miaoda',
    influencerName: 'Emily Chen',
    publishDate: '2026-07-08',
    views: 124500,
    likes: 8920,
    platform: 'TikTok',
  },
  {
    id: 'vid-002',
    title: 'Summer Skincare Routine with Portable Serum',
    thumbnail: '/spark/app/app_179d6bpa4vv/runtime/api/v1/storage/object/bucket_aadki567lgslu_static/static%2Faadki5z4uigrw_ve_miaoda',
    influencerName: 'Sofia Martinez',
    publishDate: '2026-07-05',
    views: 87300,
    likes: 6540,
    platform: 'Instagram',
  },
  {
    id: 'vid-003',
    title: 'Fitness Watch Review: 30 Days Challenge',
    thumbnail: '/spark/app/app_179d6bpa4vv/runtime/api/v1/storage/object/bucket_aadki567lgslu_static/static%2Faadki5zyfrcpu_ve_miaoda',
    influencerName: 'James Wilson',
    publishDate: '2026-07-02',
    views: 203800,
    likes: 15200,
    platform: 'YouTube',
  },
];

function formatNumber(num: number): string {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toString();
}

export default function VideosPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <main className="space-y-8 md:space-y-12">
        {/* Header Section */}
        <section className="w-full py-8 md:py-12">
          <div className="max-w-[1600px] mx-auto px-4 md:px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-3xl font-semibold text-foreground tracking-tight">
                视频库
              </h1>
              <p className="mt-2 text-muted-foreground">
                浏览和分析红人内容表现
              </p>
            </motion.div>
          </div>
        </section>

        {/* Video Grid Section */}
        <section className="w-full pb-12">
          <div className="max-w-[1600px] mx-auto px-4 md:px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {MOCK_VIDEOS.map((video, index) => (
                <motion.div
                  key={video.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                >
                  <Card
                    className="group cursor-pointer overflow-hidden border-border/50 bg-card hover:border-border hover:shadow-lg transition-all duration-200 hover:-translate-y-1"
                    onClick={() => navigate(`/videos/${video.id}`)}
                  >
                    {/* Thumbnail */}
                    <div className="relative aspect-video bg-muted overflow-hidden">
                      <Image
                        src={video.thumbnail}
                        alt={video.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                        <div className="size-12 rounded-full bg-background/90 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                          <Play className="size-5 text-primary ml-0.5" fill="currentColor" />
                        </div>
                      </div>
                      <Badge className="absolute top-3 right-3 bg-background/90 text-foreground text-xs">
                        {video.platform}
                      </Badge>
                    </div>

                    <CardContent className="p-4 space-y-3">
                      {/* Title */}
                      <h3 className="font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                        {video.title}
                      </h3>

                      {/* Influencer & Date */}
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <User className="size-3.5" />
                        <span>{video.influencerName}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="size-3.5" />
                        <span>{video.publishDate}</span>
                      </div>

                      {/* Metrics */}
                      <div className="flex items-center gap-4 pt-2 border-t border-border/40">
                        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                          <Eye className="size-3.5" />
                          <span className="tabular-nums">{formatNumber(video.views)}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                          <Heart className="size-3.5" />
                          <span className="tabular-nums">{formatNumber(video.likes)}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Empty state hint */}
            {MOCK_VIDEOS.length === 0 && (
              <div className="text-center py-16">
                <p className="text-muted-foreground">暂无视频</p>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
