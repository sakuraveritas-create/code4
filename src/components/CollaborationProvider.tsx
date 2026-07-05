import { useState, useEffect, useCallback, type ReactNode } from 'react';
import { collabStore, type IUser, type ICampaign, type IInfluencer, type ITodo, type IActivityLogEntry, type IMilestoneData } from '@/lib/collaboration/store';
import UserIdentityDialog from '@/components/UserIdentityDialog';

interface CollaborationContextValue {
  currentUser: IUser | null;
  onlineUsers: IUser[];
  campaigns: ICampaign[];
  influencers: IInfluencer[];
  todos: ITodo[];
  activityLog: IActivityLogEntry[];
  setIdentity: (name: string, color: string) => void;
  updateCampaign: (id: string, updates: Partial<ICampaign>) => void;
  updateCampaignMilestone: (campaignId: string, milestoneId: string, updates: Partial<IMilestoneData>) => void;
  addCampaignMilestone: (campaignId: string, milestone: IMilestoneData) => void;
  updateInfluencer: (id: string, updates: Partial<IInfluencer>) => void;
  toggleTodo: (id: string) => void;
  addTodo: (todo: ITodo) => void;
  resetAll: () => void;
}

export type { CollaborationContextValue };

// Simple module-level context value (no React.createContext needed for singleton)
let contextValue: CollaborationContextValue | null = null;
const listeners = new Set<() => void>();

export function useCollab(): CollaborationContextValue {
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    const unsub = collabStore.subscribe(() => {
      forceUpdate((n) => n + 1);
    });
    return unsub;
  }, []);

  // Build fresh value on each render (it's cheap — just references)
  contextValue = {
    currentUser: collabStore.currentUser,
    onlineUsers: collabStore.onlineUsers,
    campaigns: collabStore.campaigns,
    influencers: collabStore.influencers,
    todos: collabStore.todos,
    activityLog: collabStore.activityLog,
    setIdentity: (name: string, color: string) => collabStore.setIdentity(name, color),
    updateCampaign: (id: string, updates: Partial<ICampaign>) => collabStore.updateCampaign(id, updates),
    updateCampaignMilestone: (cid: string, mid: string, updates: Partial<IMilestoneData>) => collabStore.updateCampaignMilestone(cid, mid, updates),
    addCampaignMilestone: (cid: string, milestone: IMilestoneData) => collabStore.addCampaignMilestone(cid, milestone),
    updateInfluencer: (id: string, updates: Partial<IInfluencer>) => collabStore.updateInfluencer(id, updates),
    toggleTodo: (id: string) => collabStore.toggleTodo(id),
    addTodo: (todo: ITodo) => collabStore.addTodo(todo),
    resetAll: () => collabStore.resetAll(),
  };

  return contextValue;
}

export default function CollaborationProvider({ children }: { children: ReactNode }) {
  const [showIdentity, setShowIdentity] = useState(!collabStore.currentUser);
  const [, setTick] = useState(0);

  useEffect(() => {
    const unsub = collabStore.subscribe(() => {
      setTick((n) => n + 1);
      if (collabStore.currentUser) setShowIdentity(false);
    });
    return unsub;
  }, []);

  const handleIdentity = useCallback((name: string, color: string) => {
    collabStore.setIdentity(name, color);
    setShowIdentity(false);
  }, []);

  return (
    <>
      {children}
      {showIdentity && (
        <UserIdentityDialog onComplete={handleIdentity} />
      )}
    </>
  );
}
