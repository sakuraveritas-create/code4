// EXPORTS: ITodo, MOCK_TODOS
export interface ITodo {
  id: string
  title: string
  type: 'contact' | 'sample' | 'publish' | 'followup' | 'anomaly' | 'milestone'
  relatedEntityId: string
  relatedEntityType: 'influencer' | 'product' | 'video' | 'campaign'
  priority: 'high' | 'medium' | 'low'
  dueDate: string
  completed: boolean
}

export const MOCK_TODOS: ITodo[] = [
  {
    id: '1',
    title: '确认 Prime Day 合作',
    type: 'contact',
    relatedEntityId: 'inf-08',
    relatedEntityType: 'influencer',
    priority: 'high',
    dueDate: '2026-07-10',
    completed: false
  },
  {
    id: '2',
    title: '给 Emily 寄样品',
    type: 'sample',
    relatedEntityId: 'prod-3',
    relatedEntityType: 'product',
    priority: 'medium',
    dueDate: '2026-07-10',
    completed: false
  },
  {
    id: '3',
    title: '排查视频数据下滑',
    type: 'anomaly',
    relatedEntityId: 'vid-12',
    relatedEntityType: 'video',
    priority: 'high',
    dueDate: '2026-07-10',
    completed: false
  }
]