// EXPORTS: IInfluencer, MOCK_INFLUENCERS
import { avatarImages } from '@lark-apaas/client-toolkit-lite'

export interface IInfluencer {
  id: string
  name: string
  avatarUrl: string
  platform: 'TikTok' | 'Instagram' | 'YouTube' | 'Pinterest'
  country: string
  niche: string
  followers: number
  rating: number
  collaborationCount: number
  gmv: number
  roi: number
  heatScore: number
  lastUpdated: string
  tags: string[]
  pipelineStatus: 'sampling' | 'shooting' | 'published' | 'completed'
}

export const MOCK_INFLUENCERS: IInfluencer[] = [
  {
    id: '1',
    name: 'Emily Chen',
    avatarUrl: avatarImages.avatarImg1,
    platform: 'TikTok',
    country: 'US',
    niche: 'Parenting',
    followers: 852000,
    rating: 4.8,
    collaborationCount: 6,
    gmv: 15200,
    roi: 4.3,
    heatScore: 92,
    lastUpdated: '2026-07-08',
    tags: ['Castle', 'Music Table', 'Busy Board'],
    pipelineStatus: 'published',
  },
  {
    id: '2',
    name: 'Sofia Martinez',
    avatarUrl: avatarImages.avatarImg3,
    platform: 'Instagram',
    country: 'ES',
    niche: 'Lifestyle',
    followers: 1240000,
    rating: 4.5,
    collaborationCount: 3,
    gmv: 8700,
    roi: 3.1,
    heatScore: 78,
    lastUpdated: '2026-07-06',
    tags: ['Skincare Set', 'Ceramic Mug'],
    pipelineStatus: 'shooting',
  },
  {
    id: '3',
    name: 'James Wilson',
    avatarUrl: avatarImages.avatarImg7,
    platform: 'YouTube',
    country: 'UK',
    niche: 'Tech Review',
    followers: 567000,
    rating: 4.9,
    collaborationCount: 8,
    gmv: 23400,
    roi: 5.6,
    heatScore: 95,
    lastUpdated: '2026-07-09',
    tags: ['Noise Cancelling Headphones', 'Smart Watch'],
    pipelineStatus: 'sampling',
  },
]