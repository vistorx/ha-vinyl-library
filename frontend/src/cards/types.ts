import type { VRecord } from "../api";

export type Kind = "random" | "rediscovery";

/** What a card shows: the record of the day for one kind, and whether it was played. */
export interface DailyState {
  kind: Kind;
  scope: string;
  record: VRecord | null;
  played: boolean;
  picked_at: string | null;
}

export interface CardHass {
  language: string;
  callWS<T = unknown>(message: Record<string, unknown>): Promise<T>;
  connection?: {
    subscribeMessage<T>(callback: (event: T) => void, message: Record<string, unknown>): Promise<() => void>;
  };
}

export interface CardConfig {
  type: string;
  collection?: string;
  title?: string;
}
