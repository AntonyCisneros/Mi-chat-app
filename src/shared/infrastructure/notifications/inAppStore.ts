import { create } from 'zustand';

export type PendingNotification = {
  id: string;
  title: string;
  body: string;
  roomId: string;
};

type InAppState = {
  current: PendingNotification | null;
  queue: PendingNotification[];
  show: (n: PendingNotification) => void;
  dismiss: () => void;
};

export const useInAppStore = create<InAppState>((set, get) => ({
  current: null,
  queue: [],
  show: (n) => {
    const { current } = get();
    if (current) {
      set((s) => ({ queue: [...s.queue, n] }));
    } else {
      set({ current: n });
    }
  },
  dismiss: () => {
    const { queue } = get();
    if (queue.length > 0) {
      const [next, ...rest] = queue;
      set({ current: next, queue: rest });
    } else {
      set({ current: null });
    }
  },
}));
