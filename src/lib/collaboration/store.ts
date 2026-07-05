// Collaboration Store — singleton for real-time cross-tab sync
// Uses BroadcastChannel API + localStorage as fallback

import { MOCK_CAMPAIGNS, type ICampaign } from '@/data/campaigns';
import { MOCK_INFLUENCERS, type IInfluencer } from '@/data/influencers';
import { MOCK_TODOS, type ITodo } from '@/data/todos';

/* ===== Types ===== */

export interface IUser {
  userId: string;
  userName: string;
  userColor: string;
  lastHeartbeat: number;
}

export interface IActivityLogEntry {
  id: string;
  userId: string;
  userName: string;
  userColor: string;
  action: string;
  entityType: string;
  entityId: string;
  entityName: string;
  oldValue?: string;
  newValue?: string;
  timestamp: number;
}

export interface IMilestoneData {
  id: string;
  title: string;
  date: string;
  assignee: string;
  completed: boolean;
}

export const USER_COLORS = [
  '#10B981', '#3B82F6', '#8B5CF6', '#F59E0B', '#EF4444',
  '#06B6D4', '#EC4899', '#84CC16',
];

export const SUPPLEMENTARY_TODOS: ITodo[] = [
  { id: '4', title: '跟进 Sofia 视频回传', type: 'followup', relatedEntityId: 'inf-02', relatedEntityType: 'influencer', priority: 'medium', dueDate: '2026-07-03', completed: false },
  { id: '5', title: '发布 Prime Day 预热视频', type: 'publish', relatedEntityId: 'vid-04', relatedEntityType: 'video', priority: 'high', dueDate: '2026-07-03', completed: false },
  { id: '6', title: 'Back To School 活动启动', type: 'milestone', relatedEntityId: 'c-2', relatedEntityType: 'campaign', priority: 'medium', dueDate: '2026-07-05', completed: false },
  { id: '7', title: '给 James 寄 Castle 样品', type: 'sample', relatedEntityId: 'prod-1', relatedEntityType: 'product', priority: 'low', dueDate: '2026-07-03', completed: false },
  { id: '8', title: '跟进：Emily 72小时数据待确认', type: 'followup', relatedEntityId: 'inf-01', relatedEntityType: 'influencer', priority: 'high', dueDate: '2026-07-03', completed: false },
  { id: '9', title: 'Valentine\'s Day 结案报告终审', type: 'milestone', relatedEntityId: 'c-3', relatedEntityType: 'campaign', priority: 'low', dueDate: '2026-07-04', completed: false },
  { id: '10', title: '安排 Halloween 开箱视频', type: 'publish', relatedEntityId: 'vid-08', relatedEntityType: 'video', priority: 'medium', dueDate: '2026-07-04', completed: false },
  { id: '11', title: '联系3位育儿类达人', type: 'contact', relatedEntityId: 'inf-12', relatedEntityType: 'influencer', priority: 'medium', dueDate: '2026-07-03', completed: false },
];

/* ===== Storage keys ===== */
const DATA_KEY = '__imos_collab_data';
const USER_KEY = '__imos_user_identity';
const CHANNEL_NAME = 'imos-collab-v1';

/* ===== Store ===== */

class CollaborationStore {
  campaigns: ICampaign[];
  influencers: IInfluencer[];
  todos: ITodo[];
  onlineUsers: IUser[] = [];
  activityLog: IActivityLogEntry[] = [];
  currentUser: IUser | null = null;

  private channel: BroadcastChannel | null = null;
  private subscribers = new Set<() => void>();
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    this.campaigns = this.loadData('campaigns', MOCK_CAMPAIGNS);
    this.influencers = this.loadData('influencers', MOCK_INFLUENCERS);
    this.todos = this.loadData('todos', [...MOCK_TODOS, ...SUPPLEMENTARY_TODOS]);
    this.loadUser();

    try { this.channel = new BroadcastChannel(CHANNEL_NAME); } catch { /* unsupported */ }

    if (this.channel) {
      this.channel.onmessage = (e: MessageEvent) => this.handleMessage(e.data);
    }

    window.addEventListener('storage', (e: StorageEvent) => {
      if (e.key?.startsWith('imos_collab_')) this.handleStorageSync(e);
    });

    this.startHeartbeat();
  }

  /* ---- Load / Save ---- */

  private loadData<T>(field: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(`${DATA_KEY}_${field}`);
      return raw ? JSON.parse(raw) : fallback;
    } catch { return fallback; }
  }

  private saveData() {
    try {
      localStorage.setItem(`${DATA_KEY}_campaigns`, JSON.stringify(this.campaigns));
      localStorage.setItem(`${DATA_KEY}_influencers`, JSON.stringify(this.influencers));
      localStorage.setItem(`${DATA_KEY}_todos`, JSON.stringify(this.todos));
    } catch { /* quota exceeded */ }
  }

  private loadUser() {
    try {
      const raw = localStorage.getItem(USER_KEY);
      if (raw) this.currentUser = JSON.parse(raw);
    } catch { /* ignore */ }
  }

  /* ---- Identity ---- */

  setIdentity(name: string, color: string) {
    this.currentUser = {
      userId: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      userName: name || `Guest ${Math.floor(Math.random() * 9000 + 1000)}`,
      userColor: color,
      lastHeartbeat: Date.now(),
    };
    localStorage.setItem(USER_KEY, JSON.stringify(this.currentUser));
    this.broadcastHeartbeat();
    this.notify();
  }

  /* ---- Subscriptions ---- */

  subscribe(fn: () => void): () => void {
    this.subscribers.add(fn);
    return () => this.subscribers.delete(fn);
  }

  private notify() {
    this.subscribers.forEach((fn) => fn());
  }

  /* ---- Heartbeat ---- */

  private startHeartbeat() {
    this.broadcastHeartbeat();
    this.heartbeatTimer = setInterval(() => {
      this.broadcastHeartbeat();
      const now = Date.now();
      const before = this.onlineUsers.length;
      this.onlineUsers = this.onlineUsers.filter((u) => now - u.lastHeartbeat < 30000);
      if (this.onlineUsers.length !== before) this.notify();
    }, 10000);
  }

  private broadcastHeartbeat() {
    if (!this.currentUser) return;
    const msg = { type: 'HEARTBEAT' as const, user: { ...this.currentUser, lastHeartbeat: Date.now() } };
    try { this.channel?.postMessage(msg); } catch { /* ignore */ }
    this.upsertUser(msg.user);
  }

  private upsertUser(user: IUser) {
    const idx = this.onlineUsers.findIndex((u) => u.userId === user.userId);
    if (idx >= 0) this.onlineUsers[idx] = user;
    else this.onlineUsers = [...this.onlineUsers, user];
  }

  /* ---- Broadcast helpers ---- */

  private broadcast(msg: Record<string, unknown>) {
    try { this.channel?.postMessage(msg); } catch { /* ignore */ }
  }

  private addLog(action: string, entityType: string, entityId: string, entityName: string, oldValue?: string, newValue?: string) {
    if (!this.currentUser) return;
    const entry: IActivityLogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 4)}`,
      userId: this.currentUser.userId,
      userName: this.currentUser.userName,
      userColor: this.currentUser.userColor,
      action, entityType, entityId, entityName, oldValue, newValue,
      timestamp: Date.now(),
    };
    this.activityLog = [entry, ...this.activityLog].slice(0, 50);
  }

  /* ---- Incoming messages ---- */

  private handleMessage(msg: Record<string, unknown>) {
    if (!msg?.type) return;
    const type = msg.type as string;

    if (type === 'HEARTBEAT') {
      this.upsertUser(msg.user as IUser);
      this.notify();
      return;
    }
    if (type === 'DATA_SYNC') {
      const data = msg.data as Record<string, unknown>;
      if (data.campaigns) this.campaigns = data.campaigns as ICampaign[];
      if (data.influencers) this.influencers = data.influencers as IInfluencer[];
      if (data.todos) this.todos = data.todos as ITodo[];
      if (data.activityLog) this.activityLog = data.activityLog as IActivityLogEntry[];
      this.notify();
    }
  }

  private handleStorageSync(e: StorageEvent) {
    if (!e.newValue) return;
    try {
      const data = JSON.parse(e.newValue) as Record<string, unknown>;
      if (data.campaigns) this.campaigns = data.campaigns as ICampaign[];
      if (data.influencers) this.influencers = data.influencers as IInfluencer[];
      if (data.todos) this.todos = data.todos as ITodo[];
      if (data.activityLog) this.activityLog = data.activityLog as IActivityLogEntry[];
      this.notify();
    } catch { /* ignore */ }
  }

  private emitChange() {
    this.saveData();
    this.broadcast({
      type: 'DATA_SYNC',
      data: {
        campaigns: this.campaigns,
        influencers: this.influencers,
        todos: this.todos,
        activityLog: this.activityLog,
      },
    });
    this.notify();
  }

  /* ======== Campaign Actions ======== */

  updateCampaign(id: string, updates: Partial<ICampaign>) {
    const old = this.campaigns.find((c) => c.id === id);
    if (!old) return;
    this.campaigns = this.campaigns.map((c) => c.id === id ? { ...c, ...updates } : c);
    const parts: string[] = [];
    if (updates.status && updates.status !== old.status) parts.push(`状态: ${old.status} → ${updates.status}`);
    if (updates.progress != null && updates.progress !== old.progress) parts.push(`完成度: ${old.progress}% → ${updates.progress}%`);
    if (parts.length) this.addLog('更新了', 'campaign', id, old.name, undefined, parts.join(', '));
    this.emitChange();
  }

  updateCampaignMilestone(campaignId: string, milestoneId: string, updates: Partial<IMilestoneData>) {
    this.campaigns = this.campaigns.map((c) => {
      if (c.id !== campaignId) return c;
      const milestone = c.milestones.find((m) => m.id === milestoneId);
      return {
        ...c,
        milestones: c.milestones.map((m) => m.id === milestoneId ? { ...m, ...updates } : m),
      };
    });
    const campaign = this.campaigns.find((c) => c.id === campaignId);
    if (campaign) {
      const ms = campaign.milestones.find((m) => m.id === milestoneId);
      this.addLog('切换了节点', 'milestone', milestoneId, ms?.title ?? milestoneId, undefined, ms?.completed ? '已完成' : '待完成');
    }
    this.emitChange();
  }

  addCampaignMilestone(campaignId: string, milestone: IMilestoneData) {
    this.campaigns = this.campaigns.map((c) =>
      c.id === campaignId ? { ...c, milestones: [...c.milestones, milestone] } : c,
    );
    const campaign = this.campaigns.find((c) => c.id === campaignId);
    this.addLog('添加了节点', 'milestone', milestone.id, milestone.title);
    this.emitChange();
  }

  /* ======== Influencer Actions ======== */

  updateInfluencer(id: string, updates: Partial<IInfluencer>) {
    const old = this.influencers.find((i) => i.id === id);
    if (!old) return;
    this.influencers = this.influencers.map((i) => i.id === id ? { ...i, ...updates } : i);
    if (updates.pipelineStatus && updates.pipelineStatus !== old.pipelineStatus) {
      this.addLog('更新了状态', 'influencer', id, old.name, old.pipelineStatus, updates.pipelineStatus);
    }
    this.emitChange();
  }

  /* ======== Todo Actions ======== */

  toggleTodo(id: string) {
    const todo = this.todos.find((t) => t.id === id);
    if (!todo) return;
    this.todos = this.todos.map((t) => t.id === id ? { ...t, completed: !t.completed } : t);
    this.addLog(
      todo.completed ? '取消完成' : '完成了',
      'todo', id, todo.title,
    );
    this.emitChange();
  }

  addTodo(todo: ITodo) {
    this.todos = [...this.todos, todo];
    this.addLog('添加了', 'todo', todo.id, todo.title);
    this.emitChange();
  }

  /* ======== Reset ======== */

  resetAll() {
    this.campaigns = [...MOCK_CAMPAIGNS];
    this.influencers = [...MOCK_INFLUENCERS];
    this.todos = [...MOCK_TODOS, ...SUPPLEMENTARY_TODOS];
    this.activityLog = [];
    this.addLog('重置了', 'system', 'all', '所有数据');
    this.emitChange();
  }

  destroy() {
    if (this.heartbeatTimer) clearInterval(this.heartbeatTimer);
    try { this.channel?.close(); } catch { /* ignore */ }
    this.subscribers.clear();
  }
}

export const collabStore = new CollaborationStore();
