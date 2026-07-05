import { memo } from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bell, CalendarDays, AlertTriangle, ArrowRight, CheckCircle2, Package, Video } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MOCK_TODOS } from '@/data/todos';
import { MOCK_CAMPAIGNS } from '@/data/campaigns';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } },
};

const quickActionCardClasses =
  'group relative border-border/50 bg-card hover:border-border transition-all duration-200 hover:-translate-y-1 hover:shadow-md rounded-xl';

function QuickActionsSection() {
  // Today's todos for Command Center preview
  const todayTodos = MOCK_TODOS.filter((t) => !t.completed);
  const todoCount = todayTodos.length;

  // Upcoming campaigns (not completed, not too far in future)
  const upcomingCampaigns = MOCK_CAMPAIGNS.filter(
    (c) => c.status !== 'completed',
  ).slice(0, 3);

  // Urgent attention items (high priority todos)
  const urgentItems = todayTodos.filter((t) => t.priority === 'high').slice(0, 3);

  const todoTypeIcon = (type: string) => {
    switch (type) {
      case 'contact':
        return <Bell className="size-4 text-foreground/70" />;
      case 'sample':
        return <Package className="size-4 text-foreground/70" />;
      case 'publish':
        return <Video className="size-4 text-foreground/70" />;
      case 'anomaly':
        return <AlertTriangle className="size-4 text-destructive" />;
      default:
        return <CheckCircle2 className="size-4 text-foreground/70" />;
    }
  };

  return (
    <section className="w-full py-8 md:py-12">
      <div className="max-w-[1600px] mx-auto px-4 md:px-6 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl md:text-2xl font-semibold text-foreground tracking-tight">
            快捷操作
          </h2>
          <span className="text-sm text-muted-foreground">
            今日 · {new Date().toLocaleDateString('zh-CN', { month: 'long', day: 'numeric' })}
          </span>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-5"
        >
          {/* Command Center Preview */}
          <motion.div variants={itemVariants}>
            <Card className={quickActionCardClasses}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="size-9 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Bell className="size-4 text-primary" />
                    </div>
                    <CardTitle className="text-base font-semibold">指挥中心</CardTitle>
                  </div>
                  <Badge variant="default" className="rounded-full text-xs">
                    {todoCount}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-0 space-y-3">
                <p className="text-sm text-muted-foreground">
                  今日待处理任务
                </p>
                <ul className="space-y-2.5">
                  {todayTodos.slice(0, 3).map((todo) => (
                    <li key={todo.id} className="flex items-center gap-2.5 text-sm min-w-0">
                      <span className="shrink-0">{todoTypeIcon(todo.type)}</span>
                      <span className="truncate flex-1 text-foreground/90">{todo.title}</span>
                    </li>
                  ))}
                  {todayTodos.length === 0 && (
                    <li className="text-sm text-muted-foreground italic">今日全部完成</li>
                  )}
                </ul>
                <NavLink
                  to="/command-center"
                  className="flex items-center gap-1 text-sm text-primary hover:text-primary/80 font-medium pt-1 transition-colors"
                >
                  进入指挥中心
                  <ArrowRight className="size-3.5 group-hover:translate-x-0.5 transition-transform" />
                </NavLink>
              </CardContent>
            </Card>
          </motion.div>

          {/* Upcoming This Week */}
          <motion.div variants={itemVariants}>
            <Card className={quickActionCardClasses}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="size-9 rounded-lg bg-primary/10 flex items-center justify-center">
                      <CalendarDays className="size-4 text-primary" />
                    </div>
                    <CardTitle className="text-base font-semibold">即将开始</CardTitle>
                  </div>
                  <Badge variant="outline" className="rounded-full text-xs">
                    {upcomingCampaigns.length} 进行中
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-0 space-y-3">
                <p className="text-sm text-muted-foreground">
                  当前进行中的活动
                </p>
                <ul className="space-y-2.5">
                  {upcomingCampaigns.map((campaign) => (
                    <li
                      key={campaign.id}
                      className="flex items-center justify-between gap-2 text-sm min-w-0"
                    >
                      <div className="flex items-center gap-2.5 flex-1 min-w-0">
                        <span
                          className={`shrink-0 size-1.5 rounded-full ${
                            campaign.status === 'active'
                              ? 'bg-success'
                              : 'bg-warning'
                          }`}
                        />
                        <span className="truncate flex-1 text-foreground/90 font-medium">
                          {campaign.name}
                        </span>
                      </div>
                      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                        {campaign.progress}%
                      </span>
                    </li>
                  ))}
                  {upcomingCampaigns.length === 0 && (
                    <li className="text-sm text-muted-foreground italic">暂无进行中的活动</li>
                  )}
                </ul>
                <NavLink
                  to="/"
                  className="flex items-center gap-1 text-sm text-primary hover:text-primary/80 font-medium pt-1 transition-colors"
                >
                  查看时间轴
                  <ArrowRight className="size-3.5 group-hover:translate-x-0.5 transition-transform" />
                </NavLink>
              </CardContent>
            </Card>
          </motion.div>

          {/* Urgent Attention */}
          <motion.div variants={itemVariants}>
            <Card className={quickActionCardClasses}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="size-9 rounded-lg bg-destructive/10 flex items-center justify-center">
                      <AlertTriangle className="size-4 text-destructive" />
                    </div>
                    <CardTitle className="text-base font-semibold">紧急事项</CardTitle>
                  </div>
                  {urgentItems.length > 0 && (
                    <Badge variant="destructive" className="rounded-full text-xs">
                      {urgentItems.length}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="pt-0 space-y-3">
                <p className="text-sm text-muted-foreground">
                  需要立即处理的高优先级事项
                </p>
                <ul className="space-y-2.5">
                  {urgentItems.length > 0 ? (
                    urgentItems.map((item) => (
                      <li key={item.id} className="flex items-center gap-2.5 text-sm min-w-0">
                        <AlertTriangle className="size-4 text-destructive shrink-0" />
                        <span className="truncate flex-1 text-foreground/90">{item.title}</span>
                      </li>
                    ))
                  ) : (
                    <li className="text-sm text-muted-foreground italic">暂无紧急事项</li>
                  )}
                </ul>
                <NavLink
                  to="/command-center"
                  className="flex items-center gap-1 text-sm text-destructive hover:text-destructive/80 font-medium pt-1 transition-colors"
                >
                  查看全部紧急事项
                  <ArrowRight className="size-3.5 group-hover:translate-x-0.5 transition-transform" />
                </NavLink>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

export default memo(QuickActionsSection);
