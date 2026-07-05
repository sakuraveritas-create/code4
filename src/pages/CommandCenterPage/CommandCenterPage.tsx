import { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  UserPlus,
  Package,
  Video,
  RotateCcw,
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  ArrowRight,
  ChevronRight,
} from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { MOCK_TODOS, type ITodo } from '@/data/todos';
import { cn } from '@/lib/utils';
import { scopedStorage } from '@lark-apaas/client-toolkit-lite';
import { useCollab } from '@/components/CollaborationProvider';

/* ------------------------------------------------------------------ */
/*  Supplementary mock to fill all 6 categories                       */
/* ------------------------------------------------------------------ */
const SUPPLEMENTARY_TODOS: ITodo[] = [
  {
    id: '4',
    title: 'Follow up with Sofia on video return',
    type: 'followup',
    relatedEntityId: 'inf-02',
    relatedEntityType: 'influencer',
    priority: 'medium',
    dueDate: '2026-07-03',
    completed: false,
  },
  {
    id: '5',
    title: 'Publish Prime Day teaser reel',
    type: 'publish',
    relatedEntityId: 'vid-04',
    relatedEntityType: 'video',
    priority: 'high',
    dueDate: '2026-07-03',
    completed: false,
  },
  {
    id: '6',
    title: 'Back To School campaign kickoff meeting',
    type: 'milestone',
    relatedEntityId: 'c-2',
    relatedEntityType: 'campaign',
    priority: 'medium',
    dueDate: '2026-07-05',
    completed: false,
  },
  {
    id: '7',
    title: 'Send Castle sample to James',
    type: 'sample',
    relatedEntityId: 'prod-1',
    relatedEntityType: 'product',
    priority: 'low',
    dueDate: '2026-07-03',
    completed: false,
  },
  {
    id: '8',
    title: 'Follow up: Emily pending 72h data',
    type: 'followup',
    relatedEntityId: 'inf-01',
    relatedEntityType: 'influencer',
    priority: 'high',
    dueDate: '2026-07-03',
    completed: false,
  },
  {
    id: '9',
    title: 'Valentine report final review',
    type: 'milestone',
    relatedEntityId: 'c-3',
    relatedEntityType: 'campaign',
    priority: 'low',
    dueDate: '2026-07-04',
    completed: false,
  },
  {
    id: '10',
    title: 'Schedule Halloween unboxing video',
    type: 'publish',
    relatedEntityId: 'vid-08',
    relatedEntityType: 'video',
    priority: 'medium',
    dueDate: '2026-07-04',
    completed: false,
  },
  {
    id: '11',
    title: 'Reach out to 3 parenting creators',
    type: 'contact',
    relatedEntityId: 'inf-12',
    relatedEntityType: 'influencer',
    priority: 'medium',
    dueDate: '2026-07-03',
    completed: false,
  },
];

const ALL_TODOS: ITodo[] = [...MOCK_TODOS, ...SUPPLEMENTARY_TODOS];

/* ------------------------------------------------------------------ */
/*  Category definitions                                              */
/* ------------------------------------------------------------------ */
interface CategoryDef {
  type: ITodo['type'];
  label: string;
  icon: typeof UserPlus;
  accentClass: string;
  accentBg: string;
  description: string;
}

const CATEGORIES: CategoryDef[] = [
  {
    type: 'contact',
    label: '联系达人',
    icon: UserPlus,
    accentClass: 'text-primary',
    accentBg: 'bg-primary/10',
    description: '今日需联系的达人',
  },
  {
    type: 'sample',
    label: '寄送样品',
    icon: Package,
    accentClass: 'text-chart-2',
    accentBg: 'bg-chart-2/10',
    description: '待发出的样品',
  },
  {
    type: 'publish',
    label: '发布视频',
    icon: Video,
    accentClass: 'text-chart-3',
    accentBg: 'bg-chart-3/10',
    description: '今日计划发布的内容',
  },
  {
    type: 'followup',
    label: '催回传数据',
    icon: RotateCcw,
    accentClass: 'text-chart-4',
    accentBg: 'bg-chart-4/10',
    description: '待确认的数据回传',
  },
  {
    type: 'anomaly',
    label: '数据异常',
    icon: AlertTriangle,
    accentClass: 'text-destructive',
    accentBg: 'bg-destructive/10',
    description: '需检查的异常指标',
  },
  {
    type: 'milestone',
    label: '即将到来节点',
    icon: CalendarDays,
    accentClass: 'text-chart-5',
    accentBg: 'bg-chart-5/10',
    description: '本周关键事件',
  },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                           */
/* ------------------------------------------------------------------ */
const STORAGE_KEY = '__imos_todo_completed';

function loadCompleted(): Set<string> {
  try {
    const raw = scopedStorage.getItem(STORAGE_KEY);
    if (raw) return new Set(JSON.parse(raw) as string[]);
  } catch {
    // ignore
  }
  return new Set();
}

function saveCompleted(set: Set<string>) {
  try {
    scopedStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
  } catch {
    // ignore
  }
}

function getRouteForEntity(entityType: ITodo['relatedEntityType'], id: string): string {
  switch (entityType) {
    case 'influencer':
      return `/influencers/${id}`;
    case 'product':
      return `/products/${id}`;
    case 'video':
      return `/videos/${id}`;
    case 'campaign':
      return `/campaigns/${id}`;
    default:
      return '/';
  }
}

const priorityDot: Record<ITodo['priority'], string> = {
  high: 'bg-destructive',
  medium: 'bg-warning',
  low: 'bg-muted-foreground/40',
};

/* ------------------------------------------------------------------ */
/*  Component                                                         */
/* ------------------------------------------------------------------ */
const gridVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.08 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] } },
};

export default function CommandCenterPage() {
  const navigate = useNavigate();
  const { todos: sharedTodos, toggleTodo } = useCollab();

  const allTodos = useMemo(() => {
    // Merge shared todos with supplementary if shared list is shorter
    if (sharedTodos.length >= ALL_TODOS.length) return sharedTodos;
    return ALL_TODOS;
  }, [sharedTodos]);

  const toggleComplete = useCallback(
    (id: string) => {
      toggleTodo(id);
    },
    [toggleTodo],
  );

  const groupedTodos = useMemo(() => {
    const map = new Map<ITodo['type'], ITodo[]>();
    CATEGORIES.forEach((c) => map.set(c.type, []));
    allTodos.forEach((t) => {
      const arr = map.get(t.type);
      if (arr) arr.push(t);
    });
    return map;
  }, [allTodos]);

  const totalTasks = allTodos.length;
  const completedCount = allTodos.filter((t) => t.completed).length;
  const urgentCount = allTodos.filter(
    (t) => t.priority === 'high' && !t.completed,
  ).length;

  return (
    <div className="max-w-[1600px] mx-auto px-4 md:px-6 py-8 md:py-10 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold text-foreground tracking-tight">
            指挥中心
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {new Date().toLocaleDateString('zh-CN', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <SummaryPill label="总计" value={totalTasks} />
          <SummaryPill label="已完成" value={completedCount} accent="text-success" />
          {urgentCount > 0 && (
            <SummaryPill label="紧急" value={urgentCount} accent="text-destructive" />
          )}
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full h-1.5 rounded-full bg-secondary overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-success"
          initial={{ width: 0 }}
          animate={{
            width: totalTasks > 0 ? `${(completedCount / totalTasks) * 100}%` : '0%',
          }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>

      {/* Category Grid */}
      <motion.div
        variants={gridVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5"
      >
        {CATEGORIES.map((cat) => {
          const todos = groupedTodos.get(cat.type) ?? [];
          const pendingCount = todos.filter((t) => !t.completed).length;
          const Icon = cat.icon;

          return (
            <motion.div key={cat.type} variants={cardVariants}>
              <Card
                className={cn(
                  'rounded-xl border-border/50 bg-card transition-all duration-200',
                  'hover:border-border hover:shadow-sm',
                )}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={cn(
                          'size-9 rounded-lg flex items-center justify-center',
                          cat.accentBg,
                        )}
                      >
                        <Icon className={cn('size-4', cat.accentClass)} />
                      </div>
                      <div>
                        <CardTitle className="text-[15px] font-semibold">
                          {cat.label}
                        </CardTitle>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {cat.description}
                        </p>
                      </div>
                    </div>
                    {pendingCount > 0 && (
                      <Badge
                        variant={cat.type === 'anomaly' ? 'destructive' : 'secondary'}
                        className="rounded-full text-xs tabular-nums shrink-0"
                      >
                        {pendingCount}
                      </Badge>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="pt-0">
                  {todos.length === 0 ? (
                    <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
                      <CheckCircle2 className="size-4 text-success/60" />
                      All clear — nothing to do
                    </div>
                  ) : (
                    <ul className="divide-y divide-border/30">
                      {todos.map((todo) => {
                        const isDone = todo.completed;
                        return (
                          <li
                            key={todo.id}
                            className={cn(
                              'flex items-center gap-3 py-3 group min-w-0 transition-colors',
                              isDone && 'opacity-50',
                            )}
                          >
                            <Checkbox
                              checked={isDone}
                              onCheckedChange={() => toggleComplete(todo.id)}
                              className="shrink-0 size-4"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                navigate(
                                  getRouteForEntity(todo.relatedEntityType, todo.relatedEntityId),
                                )
                              }
                              className="flex-1 min-w-0 text-left group/item"
                            >
                              <span
                                className={cn(
                                  'text-sm text-foreground block truncate',
                                  isDone && 'line-through text-muted-foreground',
                                )}
                              >
                                {todo.title}
                              </span>
                              <span className="flex items-center gap-2 mt-0.5">
                                <span
                                  className={cn(
                                    'inline-block size-1.5 rounded-full shrink-0',
                                    priorityDot[todo.priority],
                                  )}
                                />
                                <span className="text-[11px] text-muted-foreground tabular-nums">
                                  {todo.dueDate.slice(5)}
                                </span>
                              </span>
                            </button>
                            <ChevronRight
                              className={cn(
                                'size-3.5 text-muted-foreground/0 group-hover/item:text-muted-foreground transition-colors shrink-0',
                              )}
                            />
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  {pendingCount > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          cat.type === 'anomaly' || cat.type === 'contact'
                            ? '/influencers'
                            : '/',
                        )
                      }
                      className="flex items-center gap-1 text-xs font-medium text-primary hover:text-primary/80 mt-3 pt-2 border-t border-border/30 w-full transition-colors"
                    >
                      View all
                      <ArrowRight className="size-3" />
                    </button>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Sub-components                                                    */
/* ------------------------------------------------------------------ */

function SummaryPill({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: string;
}) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-border/50 px-3 py-1.5">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span
        className={cn(
          'text-sm font-semibold tabular-nums',
          accent ?? 'text-foreground',
        )}
      >
        {value}
      </span>
    </div>
  );
}
