import { Inject, Injectable } from '@nestjs/common';
import { EVENT_REPOSITORY } from '@/events/domain/event.repository';
import type {
  EventFilter,
  EventRepository,
} from '@/events/domain/event.repository';

@Injectable()
export class ListEventsUseCase {
  constructor(
    @Inject(EVENT_REPOSITORY) private readonly repo: EventRepository,
  ) {}

  async execute(filters?: EventFilter) {
    return (await this.repo.findMany(filters)).map((e) => e.snapshot());
  }
}
