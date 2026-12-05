export type BankingEventMap = {
  'session:expired': { reason: string };
  'module:loaded': { moduleId: string };
  'module:failed': { moduleId: string; message: string };
  'privacy:toggled': { visible: boolean };
  'navigation:request': { moduleId: string; routeName?: string };
};

type EventHandler<T> = (payload: T) => void;

export interface EventBus<Events extends Record<string, unknown> = BankingEventMap> {
  publish<K extends keyof Events>(event: K, payload: Events[K]): void;
  subscribe<K extends keyof Events>(event: K, handler: EventHandler<Events[K]>): () => void;
  clear(): void;
}

export function createEventBus<Events extends Record<string, unknown> = BankingEventMap>(): EventBus<Events> {
  const listeners = new Map<keyof Events, Set<EventHandler<unknown>>>();

  return {
    publish(event, payload) {
      const handlers = listeners.get(event);
      if (!handlers) return;
      for (const handler of handlers) {
        handler(payload);
      }
    },
    subscribe(event, handler) {
      let handlers = listeners.get(event);
      if (!handlers) {
        handlers = new Set();
        listeners.set(event, handlers);
      }
      const wrapped = handler as EventHandler<unknown>;
      handlers.add(wrapped);
      return () => {
        handlers?.delete(wrapped);
      };
    },
    clear() {
      listeners.clear();
    },
  };
}

export const appEventBus = createEventBus<BankingEventMap>();
