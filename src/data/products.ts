// EXPORTS: IProduct, MOCK_PRODUCTS

export interface IProduct {
  id: string
  name: string
  category: string
  totalGmv: number
  totalImpressions: number
  influencerCount: number
  imageUrl: string
}

export const MOCK_PRODUCTS: IProduct[] = [
  {
    id: '1',
    name: 'Wireless NC Headphones',
    category: 'Electronics',
    totalGmv: 128500,
    totalImpressions: 2450000,
    influencerCount: 36,
    imageUrl: '/spark/app/app_179d6bpa4vv/runtime/api/v1/storage/object/bucket_aadki567lgslu_static/static%2Faadki52yszmfu_ve_miaoda'
  },
  {
    id: '2',
    name: 'Portable Skin Serum',
    category: 'Beauty',
    totalGmv: 89200,
    totalImpressions: 1860000,
    influencerCount: 24,
    imageUrl: '/spark/app/app_179d6bpa4vv/runtime/api/v1/storage/object/bucket_aadki567lgslu_static/static%2Faadki5z4uigrw_ve_miaoda'
  },
  {
    id: '3',
    name: 'Smart Fitness Watch',
    category: 'Wearables',
    totalGmv: 156800,
    totalImpressions: 3120000,
    influencerCount: 42,
    imageUrl: '/spark/app/app_179d6bpa4vv/runtime/api/v1/storage/object/bucket_aadki567lgslu_static/static%2Faadki5zyfrcpu_ve_miaoda'
  }
]