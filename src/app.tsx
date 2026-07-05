import { Routes, Route } from "react-router-dom";
import { Layout } from "@/components/Layout";
import NotFoundPage from "@/pages/NotFoundPage/NotFoundPage";

import TimelinePage from "@/pages/TimelinePage/TimelinePage";
import InfluencersPage from "@/pages/InfluencersPage/InfluencersPage";
import ProductsPage from "@/pages/ProductsPage/ProductsPage";
import VideosPage from "@/pages/VideosPage/VideosPage";
import SeoPage from "@/pages/SeoPage/SeoPage";
import CommunityPage from "@/pages/CommunityPage/CommunityPage";
import AnalyticsPage from "@/pages/AnalyticsPage/AnalyticsPage";
import CommandCenterPage from "@/pages/CommandCenterPage/CommandCenterPage";
import CampaignDetailPage from "@/pages/CampaignDetailPage/CampaignDetailPage";
import InfluencerDetailPage from "@/pages/InfluencerDetailPage/InfluencerDetailPage";
import VideoDetailPage from "@/pages/VideoDetailPage/VideoDetailPage";
import ProductDetailPage from "@/pages/ProductDetailPage/ProductDetailPage";
import CommunityCategoryPage from "@/pages/CommunityCategoryPage/CommunityCategoryPage";
import MarketingCalendarPage from "@/pages/MarketingCalendarPage/MarketingCalendarPage";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<TimelinePage />} />
        <Route path="influencers" element={<InfluencersPage />} />
        <Route path="influencers/:id" element={<InfluencerDetailPage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="products/:id" element={<ProductDetailPage />} />
        <Route path="videos" element={<VideosPage />} />
        <Route path="videos/:id" element={<VideoDetailPage />} />
        <Route path="seo" element={<SeoPage />} />
        <Route path="community" element={<CommunityPage />} />
        <Route path="community/:categoryId" element={<CommunityCategoryPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="command-center" element={<CommandCenterPage />} />
        <Route path="campaigns/:id" element={<CampaignDetailPage />} />
        <Route path="calendar" element={<MarketingCalendarPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
