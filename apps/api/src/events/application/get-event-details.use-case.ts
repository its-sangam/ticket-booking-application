import { Inject, Injectable } from '@nestjs/common';
import { DomainError } from '@/shared/domain/domain-error';
import { EVENT_REPOSITORY } from '@/events/domain/event.repository';
import type {
  EventFilter,
  EventRepository,
} from '@/events/domain/event.repository';

@Injectable()
export class GetEventDetailsUseCase {
  constructor(
    @Inject(EVENT_REPOSITORY) private readonly repo: EventRepository,
  ) {}

  async execute(id: string, filter?: EventFilter) {
    const event = await this.repo.findById(id, filter);
    if (!event) throw new DomainError('Event not found', 'not_found');
    return event.snapshot();
  }
}
