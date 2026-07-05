// EXPORTS: ICampaign, MOCK_CAMPAIGNS
export interface ICampaign {
  id: string
  name: string
  date: string
  monthIndex: number
  region: string
  progress: number
  influencerCount: number
  productCount: number
  status: 'planning' | 'active' | 'completed'
  owner: string
  milestones: IMilestone[]
}

interface IMilestone {
  id: string
  title: string
  date: string
  assignee: string
  completed: boolean
}

export const MOCK_CAMPAIGNS: ICampaign[] = [
  {
    id: '1',
    name: 'Prime Day',
    date: '2026-07-10',
    monthIndex: 6,
    region: 'US',
    progress: 70,
    influencerCount: 36,
    productCount: 5,
    status: 'active',
    owner: 'Sarah Chen',
    milestones: [
      { id: 'm1', title: '样品已寄出', date: '2026-07-01', assignee: 'Logistics', completed: true },
      { id: 'm2', title: '达人已确认', date: '2026-07-03', assignee: 'Sarah Chen', completed: true },
      { id: 'm3', title: '视频已发布', date: '2026-07-08', assignee: 'Content Team', completed: false },
      { id: 'm4', title: '数据复盘', date: '2026-07-15', assignee: 'Analytics', completed: false }
    ]
  },
  {
    id: '2',
    name: 'Back To School',
    date: '2026-08-15',
    monthIndex: 7,
    region: 'Global',
    progress: 25,
    influencerCount: 24,
    productCount: 8,
    status: 'planning',
    owner: 'Mike Ross',
    milestones: [
      { id: 'm5', title: '产品选定', date: '2026-07-20', assignee: 'Merchandising', completed: true },
      { id: 'm6', title: '外联启动', date: '2026-08-01', assignee: 'Mike Ross', completed: false },
      { id: 'm7', title: '内容截止日', date: '2026-08-10', assignee: 'Content Team', completed: false }
    ]
  },
  {
    id: '3',
    name: 'Valentine\'s Day',
    date: '2026-02-14',
    monthIndex: 1,
    region: 'EU',
    progress: 100,
    influencerCount: 18,
    productCount: 3,
    status: 'completed',
    owner: 'Emma Liu',
    milestones: [
      { id: 'm8', title: '活动简报', date: '2026-01-10', assignee: 'Emma Liu', completed: true },
      { id: 'm9', title: '全部视频上线', date: '2026-02-10', assignee: 'Content Team', completed: true },
      { id: 'm10', title: '结案报告', date: '2026-02-20', assignee: 'Analytics', completed: true }
    ]
  }
]