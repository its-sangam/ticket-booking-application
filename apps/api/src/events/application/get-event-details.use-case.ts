import { Inject, Injectable } from '@nestjs/common';
import { DomainError } from '@/shared/domain/domain-error';
import { EVENT_REPOSITORY } from '@/events/domain/event.repository';
import type { EventRepository } from '@/events/domain/event.repository';

async function getOrFail(repo: EventRepository, id: string) {
  const event = await repo.findById(id);
  if (!event) throw new DomainError('Event not found', 'not_found');
  return event;
}

@Injectable()
export class GetEventDetailsUseCase {
  constructor(
    @Inject(EVENT_REPOSITORY) private readonly repo: EventRepository,
  ) {}

  async execute(id: string) {
    return (await getOrFail(this.repo, id)).snapshot();
  }
}
