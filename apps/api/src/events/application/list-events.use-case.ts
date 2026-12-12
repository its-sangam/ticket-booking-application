import { Inject, Injectable } from '@nestjs/common';
import { EventStatus } from '@/events/domain/event';
import { EVENT_REPOSITORY } from '@/events/domain/event.repository';
import type { EventRepository } from '@/events/domain/event.repository';

@Injectable()
export class ListEventsUseCase {
  constructor(
    @Inject(EVENT_REPOSITORY) private readonly repo: EventRepository,
  ) {}

  async execute(status?: EventStatus) {
    return (await this.repo.findMany(status)).map((e) => e.snapshot());
  }
}
