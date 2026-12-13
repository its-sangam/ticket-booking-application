import { randomUUID } from 'crypto';
import { DomainError } from '@/shared/domain/domain-error';

export interface CatalogProps{
    id: string;
    abbreviation: string;
    title: string;
}

// export interface TicketPrice {
//   id: string;
//   catalogueId: string;
//   amountMinor: number;
// }

// export interface EventProps {
//   id: string;
//   code: string;
//   title: string;
//   description: string | null;
//   eventDate: Date;
//   venue: string;
//   currency: Currency;
//   status: EventStatus;
//   ticketPrices: TicketPrice[];
// }

export interface NewEvent {
  id: string;
    abbreviation: string;
    title: string;
}

// const TRANSITIONS: Record<EventStatus, EventStatus[]> = {
//   draft: ['ongoing', 'archived'],
//   ongoing: ['completed', 'archived'],
//   completed: ['archived'],
//   archived: [],
// };

export class TicketCatalogEvent {
  private constructor(private props: CatalogProps) {}

  static create(input: NewEvent): TicketCatalogEvent {
    return new TicketCatalogEvent({
      id: randomUUID(),
      abbreviation: input.abbreviation,
      title: input.title
    });
  }

  static restore(props: CatalogProps): TicketCatalogEvent {
    return new TicketCatalogEvent(props);
  }

  snapshot(): CatalogProps {
    return {
      ...this.props
    };
  }
}
