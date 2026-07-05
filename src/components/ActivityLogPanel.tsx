import { memo, useState, useCallback, type KeyboardEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, Users, Activity, MessageSquare, Send, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import type { IUser, IActivityLogEntry } from '@/lib/collaboration/store';
import { toast } from 'sonner';

interface ActivityLogPanelProps {
  open: boolean;
  onClose: () => void;
  onlineUsers: IUser[];
  activityLog: IActivityLogEntry[];
  onReset: () => void;
}

/* ===== Mock team chat messages ===== */

interface ChatMessage {
  id: string;
  userName: string;
  userColor: string;
  text: string;
  timestamp: number;
}

const INITIAL_CHAT: ChatMessage[] = [
  { id: 'c1', userName: 'Sarah', userColor: '#3B82F6', text: 'Prime Day 准备工作进展顺利！', timestamp: Date.now() - 3600000 },
  { id: 'c2', userName: 'Mike', userColor: '#10B981', text: 'Back To School 产品选定完成 ✅', timestamp: Date.now() - 1800000 },
];

function formatTime(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
}

function formatRelative(ts: number): string {
  const diff = Date.now() - ts;
  if (diff < 60000) return '刚刚';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`;
  return new Date(ts).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
}

function ActivityLogPanel({ open, onClose, onlineUsers, activityLog, onReset }: ActivityLogPanelProps) {
  const [activeTab, setActiveTab] = useState<'activity' | 'users' | 'chat'>('activity');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT);
  const [chatInput, setChatInput] = useState('');

  const handleSendChat = useCallback(() => {
    if (!chatInput.trim()) return;
    const msg: ChatMessage = {
      id: `chat-${Date.now()}`,
      userName: 'You',
      userColor: '#8B5CF6',
      text: chatInput.trim(),
      timestamp: Date.now(),
    };
    setChatMessages((prev) => [...prev, msg]);
    setChatInput('');
  }, [chatInput]);

  const handleChatKeyDown = useCallback((e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendChat();
    }
  }, [handleSendChat]);

  const handleReset = () => {
    onReset();
    toast.success('数据已重置为演示数据');
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40"
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            initial={{ opacity: 0, x: 40, scale: 0.97 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-14 right-4 z-50 w-[380px] max-h-[calc(100vh-80px)] rounded-2xl border border-border/50 bg-card shadow-xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border/40">
              <div className="flex items-center gap-2">
                <Bell className="size-4 text-primary" />
                <h3 className="text-sm font-semibold text-foreground">协作中心</h3>
                <Badge variant="outline" className="text-[10px] px-1.5 py-0 h-4">
                  {onlineUsers.length} 人在线
                </Badge>
              </div>
              <div className="flex items-center gap-1.5">
                <Button variant="ghost" size="sm" className="h-7 px-2 text-xs text-muted-foreground" onClick={handleReset}>
                  <RotateCcw className="size-3 mr-1" />
                  重置
                </Button>
                <button
                  type="button"
                  onClick={onClose}
                  className="size-7 rounded-lg hover:bg-muted flex items-center justify-center transition-colors"
                >
                  <X className="size-4 text-muted-foreground" />
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-0.5 px-3 py-2 border-b border-border/30">
              <TabButton active={activeTab === 'activity'} onClick={() => setActiveTab('activity')} icon={Activity} label="操作日志" count={activityLog.length} />
              <TabButton active={activeTab === 'users'} onClick={() => setActiveTab('users')} icon={Users} label="在线用户" count={onlineUsers.length} />
              <TabButton active={activeTab === 'chat'} onClick={() => setActiveTab('chat')} icon={MessageSquare} label="团队聊天" count={chatMessages.length} />
            </div>

            {/* Content */}
            <ScrollArea className="flex-1">
              {activeTab === 'activity' && (
                <div className="p-3 space-y-1">
                  {activityLog.length === 0 ? (
                    <div className="text-center py-8">
                      <Activity className="size-8 text-muted-foreground/30 mx-auto mb-2" />
                      <p className="text-xs text-muted-foreground">暂无操作记录</p>
                      <p className="text-[10px] text-muted-foreground/60 mt-0.5">进行操作后将在此显示</p>
                    </div>
                  ) : (
                    activityLog.slice(0, 20).map((log) => (
                      <ActivityItem key={log.id} log={log} />
                    ))
                  )}
                </div>
              )}

              {activeTab === 'users' && (
                <div className="p-3 space-y-2">
                  {onlineUsers.length === 0 ? (
                    <div className="text-center py-8">
                      <Users className="size-8 text-muted-foreground/30 mx-auto mb-2" />
                      <p className="text-xs text-muted-foreground">暂无在线用户</p>
                    </div>
                  ) : (
                    onlineUsers.map((user) => (
                      <div key={user.userId} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/40 transition-colors">
                        <div
                          className="size-8 rounded-full flex items-center justify-center text-xs font-semibold text-white shrink-0"
                          style={{ backgroundColor: user.userColor }}
                        >
                          {user.userName.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-foreground truncate">{user.userName}</div>
                          <div className="text-[10px] text-muted-foreground">当前在线</div>
                        </div>
                        <span className="relative flex size-2 shrink-0">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75" />
                          <span className="relative inline-flex size-2 rounded-full bg-success" />
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'chat' && (
                <div className="p-3 space-y-3">
                  {chatMessages.map((msg) => (
                    <div key={msg.id} className="flex items-start gap-2.5">
                      <div
                        className="size-6 rounded-full flex items-center justify-center text-[10px] font-semibold text-white shrink-0 mt-0.5"
                        style={{ backgroundColor: msg.userColor }}
                      >
                        {msg.userName.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-xs font-medium text-foreground">{msg.userName}</span>
                          <span className="text-[10px] text-muted-foreground">{formatTime(msg.timestamp)}</span>
                        </div>
                        <p className="text-sm text-foreground/90">{msg.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>

            {/* Chat input (only in chat tab) */}
            {activeTab === 'chat' && (
              <div className="px-3 py-2.5 border-t border-border/40">
                <div className="flex items-center gap-2">
                  <Input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={handleChatKeyDown}
                    placeholder="输入消息..."
                    className="h-8 text-sm"
                  />
                  <Button size="icon" variant="ghost" className="size-8 shrink-0" onClick={handleSendChat}>
                    <Send className="size-3.5" />
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/* ===== Sub-components ===== */

function TabButton({ active, onClick, icon: Icon, label, count }: {
  active: boolean;
  onClick: () => void;
  icon: typeof Activity;
  label: string;
  count: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors flex-1 justify-center',
        active
          ? 'bg-primary/10 text-primary'
          : 'text-muted-foreground hover:text-foreground hover:bg-muted/50',
      )}
    >
      <Icon className="size-3.5" />
      {label}
      {count > 0 && (
        <span className={cn(
          'text-[10px] tabular-nums',
          active ? 'text-primary/70' : 'text-muted-foreground/60',
        )}>
          {count}
        </span>
      )}
    </button>
  );
}

function ActivityItem({ log }: { log: IActivityLogEntry }) {
  return (
    <div className="flex items-start gap-2.5 p-2 rounded-lg hover:bg-muted/30 transition-colors">
      <div
        className="size-6 rounded-full flex items-center justify-center text-[10px] font-semibold text-white shrink-0 mt-0.5"
        style={{ backgroundColor: log.userColor }}
      >
        {log.userName.charAt(0).toUpperCase()}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-foreground leading-relaxed">
          <span className="font-medium">{log.userName}</span>
          {' '}
          <span className="text-muted-foreground">{log.action}</span>
          {' '}
          <span className="font-medium">{log.entityName}</span>
        </p>
        {log.newValue && (
          <p className="text-[11px] text-muted-foreground mt-0.5">{log.newValue}</p>
        )}
        <p className="text-[10px] text-muted-foreground/60 mt-0.5">{formatRelative(log.timestamp)}</p>
      </div>
    </div>
  );
}

export default memo(ActivityLogPanel);
