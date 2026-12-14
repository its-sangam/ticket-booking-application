import type { EventStatus, TicketedEvent } from './event';

export const EVENT_REPOSITORY = Symbol('EVENT_REPOSITORY');

export interface EventFilter {
  status?: EventStatus;
  code?: string;
  venue?: string;
  dateFrom?: Date;
  dateTo?: Date;
}

export interface EventRepository {
  checkCatalogue(tier: string): Promise<boolean>;
  findById(id: string, filter?: EventFilter): Promise<TicketedEvent | null>;
  findMany(filter?: EventFilter): Promise<TicketedEvent[]>;
}
