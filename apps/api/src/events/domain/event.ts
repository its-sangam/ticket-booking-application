import { randomUUID } from 'crypto';
import { DomainError } from '@/shared/domain/domain-error';

export const EVENT_STATUSES = [
  'draft',
  'ongoing',
  'completed',
  'archived',
] as const;
export const CURRENCIES = ['NPR', 'USD', 'INR', 'EUR', 'GBP'] as const;
export type EventStatus = (typeof EVENT_STATUSES)[number];
export type Currency = (typeof CURRENCIES)[number];

export interface TicketPrice {
  id: string;
  title:string;
  abbreviation: string;
  amountMinor: number;
  capacity: number;
  available: number;
}

export interface EventProps {
  id: string;
  code: string;
  title: string;
  description: string | null;
  eventDate: Date;
  venue: string;
  currency: Currency;
  status: EventStatus;
  tickets: TicketPrice[];
}

export interface NewEvent {
  code: string;
  title: string;
  description?: string;
  eventDate: Date;
  venue?: string;
  currency?: Currency;
}

const TRANSITIONS: Record<EventStatus, EventStatus[]> = {
  draft: ['ongoing', 'archived'],
  ongoing: ['completed', 'archived'],
  completed: ['archived'],
  archived: [],
};

export class TicketedEvent {
  private constructor(private props: EventProps) {}

  static create(input: NewEvent): TicketedEvent {
    if (input.eventDate <= new Date()) {
      throw new DomainError('Event date must be in the future');
    }
    return new TicketedEvent({
      id: randomUUID(),
      code: input.code,
      title: input.title,
      description: input.description ?? null,
      eventDate: input.eventDate,
      venue: input.venue ?? 'To be announced',
      currency: input.currency ?? 'USD',
      status: 'draft',
      tickets: [],
    });
  }

  static restore(props: EventProps): TicketedEvent {
    return new TicketedEvent(props);
  }

  setTicketPrices(prices: Omit<TicketPrice, 'id'>[]): void {
    prices.forEach((p) => {
      if (p.capacity < 0) {
        throw new DomainError('Capacity cannot be negative');
      }
      if (p.available < 0) {
        throw new DomainError('Available cannot be negative');
      }
    });
    if (this.props.status !== 'draft') {
      throw new DomainError(
        'Prices can only change while in draft',
        'conflict',
      );
    }
    if (new Set(prices.map((p) => p.abbreviation)).size !== prices.length) {
      throw new DomainError('Duplicate ticket type');
    }
    if (prices.some((p) => p.amountMinor < 0)) {
      throw new DomainError('Price cannot be negative');
    }
    // keep existing ids, since bookings may reference them later
    this.props.tickets = prices.map((p) => ({
      ...p,
      id:
        this.props.tickets.find((t) => t.abbreviation === p.abbreviation)
          ?.id ?? randomUUID(),
    }));
  }

  changeStatus(next: EventStatus): void {
    if (!TRANSITIONS[this.props.status].includes(next)) {
      throw new DomainError(
        `Cannot move from ${this.props.status} to ${next}`,
        'conflict',
      );
    }
    if (next === 'ongoing') {
      if (this.props.tickets.length === 0) {
        throw new DomainError('Add ticket prices before publishing');
      }
      if (this.props.eventDate <= new Date()) {
        throw new DomainError('Cannot publish a past event');
      }
    }
    this.props.status = next;
  }

  snapshot(): EventProps {
    return {
      ...this.props,
      tickets: this.props.tickets.map((p) => ({ ...p })),
    };
  }
}
