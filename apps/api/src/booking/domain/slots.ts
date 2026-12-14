export const SLOT_STORE = Symbol('SLOT_STORE');

export interface Hold {
  id: string;
  eventId: string;
  tier: string;
  pax: number;
  unitMinor: number;
  currency: string;
  expiresAt: string;
}

export interface SlotsStore {
  releaseExpired(eventId: string): Promise<void>;
  heldSeats(eventId: string): Promise<Record<string, number>>;
  // false when fewer than hold.pax seats are free
  holdSlot(hold: Hold, unreserved: number): Promise<boolean>;
  findHold(eventId: string, holdId: string): Promise<Hold | null>;
  removeHold(eventId: string, holdId: string): Promise<void>;
  // false when the key was already used for a different request
  claimIdempotencyKey(key: string, requestHash: string): Promise<boolean>;
}
