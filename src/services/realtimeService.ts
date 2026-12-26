import type { RealtimeChannel } from '@supabase/supabase-js';

import { supabase } from '@/lib/supabase';
import type { RealtimeEvent } from '@/types/models';

type Listener = (event: RealtimeEvent) => void;

const listeners = new Set<Listener>();

export function subscribeDemoRealtime(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function emitDemoRealtime(
  type: RealtimeEvent['type'],
  entityId?: string,
): void {
  const event: RealtimeEvent = {
    type,
    entityId,
    timestamp: new Date().toISOString(),
    source: 'demo',
  };
  listeners.forEach((listener) => {
    listener(event);
  });
}

/**
 * Factory for future live Supabase Realtime subscriptions.
 * Only call once the corresponding production table & RLS policies exist.
 */
export function createLiveTableSubscription(params: {
  channelName: string;
  table: string;
  filter?: string;
  onChange: () => void;
}): (() => void) | null {
  if (!supabase) return null;

  const channel: RealtimeChannel = supabase
    .channel(params.channelName)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: params.table,
        ...(params.filter ? { filter: params.filter } : {}),
      },
      params.onChange,
    )
    .subscribe();

  return () => {
    void supabase?.removeChannel(channel);
  };
}
