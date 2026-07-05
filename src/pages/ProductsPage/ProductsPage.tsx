import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Box, Users, TrendingUp, Eye } from 'lucide-react';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Image } from '@/components/ui/image';
import { MOCK_PRODUCTS } from '@/data/products';

const ALL_CATEGORIES = ['All', ...Array.from(new Set(MOCK_PRODUCTS.map((p) => p.category)))];

function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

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

export default function ProductsPage() {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const filteredProducts = useMemo(() => {
    return MOCK_PRODUCTS.filter((p) => {
      const matchKeyword =
        keyword.trim() === '' ||
        p.name.toLowerCase().includes(keyword.toLowerCase()) ||
        p.category.toLowerCase().includes(keyword.toLowerCase());
      const matchCategory = activeCategory === 'All' || p.category === activeCategory;
      return matchKeyword && matchCategory;
    });
  }, [keyword, activeCategory]);

  return (
    <div className="min-h-screen bg-background">
      <main className="max-w-[1600px] mx-auto px-4 md:px-6 py-8 md:py-12 space-y-8">
        {/* Page Header */}
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold text-foreground tracking-tight">
            产品中心
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            浏览和管理你的产品库
          </p>
        </div>

        {/* Search + Category Filter */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          {/* Search */}
          <div className="relative w-full sm:max-w-[320px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜索产品..."
              className="pl-9 bg-background"
            />
          </div>

          {/* Category pills */}
          <div className="flex items-center gap-2 flex-wrap">
            {ALL_CATEGORIES.map((cat) => (
              <Button
                key={cat}
                variant={activeCategory === cat ? 'default' : 'outline'}
                size="sm"
                onClick={() => setActiveCategory(cat)}
                className="rounded-full text-xs"
              >
                {cat}
              </Button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
            <Box className="size-10 mb-3 opacity-40" />
            <p className="text-sm">未找到匹配产品</p>
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
          >
            {filteredProducts.map((product) => (
              <motion.div key={product.id} variants={itemVariants}>
                <button
                  type="button"
                  onClick={() => navigate(`/products/${product.id}`)}
                  className="group w-full text-left rounded-xl border border-border/50 bg-card overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:border-border hover:shadow-[0_4px_16px_rgba(0_0_0_0.06),0_8px_24px_rgba(0_0_0_0.04)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  {/* Product image */}
                  <div className="aspect-square w-full overflow-hidden bg-muted/40">
                    <Image
                      src={product.imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>

                  {/* Info */}
                  <div className="p-4 space-y-3">
                    <div>
                      <h3 className="text-sm font-semibold text-foreground truncate">
                        {product.name}
                      </h3>
                      <Badge variant="outline" className="mt-1.5 text-[10px] px-1.5 py-0 h-4">
                        {product.category}
                      </Badge>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <div className="flex items-center gap-1 text-muted-foreground mb-0.5">
                          <TrendingUp className="size-3" />
                          <span className="text-[10px]">GMV</span>
                        </div>
                        <p className="text-sm font-semibold tabular-nums text-foreground">
                          ${formatNumber(product.totalGmv)}
                        </p>
                      </div>
                      <div>
                        <div className="flex items-center gap-1 text-muted-foreground mb-0.5">
                          <Eye className="size-3" />
                          <span className="text-[10px]">曝光量</span>
                        </div>
                        <p className="text-sm font-semibold tabular-nums text-foreground">
                          {formatNumber(product.totalImpressions)}
                        </p>
                      </div>
                      <div>
                        <div className="flex items-center gap-1 text-muted-foreground mb-0.5">
                          <Users className="size-3" />
                          <span className="text-[10px]">达人数</span>
                        </div>
                        <p className="text-sm font-semibold tabular-nums text-foreground">
                          {product.influencerCount}
                        </p>
                      </div>
                    </div>
                  </div>
                </button>
              </motion.div>
            ))}
          </motion.div>
        )}
      </main>
    </div>
  );
}
