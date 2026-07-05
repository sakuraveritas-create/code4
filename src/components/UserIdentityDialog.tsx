import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { USER_COLORS } from '@/lib/collaboration/store';
import { cn } from '@/lib/utils';

interface UserIdentityDialogProps {
  onComplete: (name: string, color: string) => void;
}

export default function UserIdentityDialog({ onComplete }: UserIdentityDialogProps) {
  const [name, setName] = useState('');
  const [selectedColor, setSelectedColor] = useState(USER_COLORS[0]);

  const handleSubmit = () => {
    onComplete(name.trim(), selectedColor);
  };

  const handleSkip = () => {
    onComplete('', selectedColor);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-sm"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-sm mx-4 rounded-2xl border border-border/50 bg-card p-6 shadow-lg"
        >
          {/* Header */}
          <div className="flex items-center gap-3 mb-5">
            <div className="size-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Sparkles className="size-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-foreground">欢迎加入指挥中心</h2>
              <p className="text-xs text-muted-foreground">设置你的协作身份</p>
            </div>
          </div>

          {/* Name input */}
          <div className="space-y-2 mb-5">
            <label className="text-sm font-medium text-foreground">
              你的名字 <span className="text-muted-foreground font-normal">（可选）</span>
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="请输入你的名字..."
              className="h-10"
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            />
          </div>

          {/* Color picker */}
          <div className="space-y-2 mb-6">
            <label className="text-sm font-medium text-foreground">选择你的颜色</label>
            <div className="flex items-center gap-2.5">
              {USER_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  className={cn(
                    'size-8 rounded-full transition-all duration-150',
                    selectedColor === color
                      ? 'ring-2 ring-offset-2 ring-offset-card scale-110'
                      : 'hover:scale-105 opacity-60 hover:opacity-100',
                  )}
                  style={{
                    backgroundColor: color,
                    ...(selectedColor === color ? { ringColor: color } : {}),
                  }}
                />
              ))}
            </div>
          </div>

          {/* Preview */}
          <div className="flex items-center gap-3 mb-5 p-3 rounded-xl bg-muted/40">
            <div
              className="size-9 rounded-full flex items-center justify-center text-sm font-semibold text-white shrink-0"
              style={{ backgroundColor: selectedColor }}
            >
              {name.trim() ? name.trim()[0].toUpperCase() : 'G'}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-medium text-foreground truncate">
                {name.trim() || 'Guest'}
              </div>
              <div className="text-xs text-muted-foreground">
                {name.trim() ? '准备开始协作' : '默认身份'}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground"
              onClick={handleSkip}
            >
              跳过
            </Button>
            <Button className="flex-1" onClick={handleSubmit}>
              <Sparkles className="size-4 mr-1.5" />
              开始协作
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
