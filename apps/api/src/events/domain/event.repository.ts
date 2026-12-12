import type { EventStatus, TicketedEvent } from './event';

export const EVENT_REPOSITORY = Symbol('EVENT_REPOSITORY');

export interface EventRepository {
  save(event: TicketedEvent): Promise<void>;
  findById(id: string): Promise<TicketedEvent | null>;
  findMany(status?: EventStatus): Promise<TicketedEvent[]>;
}
