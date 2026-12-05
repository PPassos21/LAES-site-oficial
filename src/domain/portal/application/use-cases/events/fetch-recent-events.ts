import { Either, right } from "@/core/either";
import { EventsRepository } from "../../repositories/events-repository";
import { EventWithAnexo } from "@domain/portal/enterprise/entities/value-objects/event-with-anexo";
import { Injectable } from "@nestjs/common";

interface FetchRecentEventsUseCaseRequest {
  page: number;
}

type FetchRecentEventsUseCaseResponse = Either<
  null,
  { events: EventWithAnexo[] }
>;

@Injectable()
export class FetchRecentEventsUseCase {
  constructor(private eventsRepository: EventsRepository) {}

  async execute({
    page,
  }: FetchRecentEventsUseCaseRequest): Promise<FetchRecentEventsUseCaseResponse> {
    const events = await this.eventsRepository.findManyRecentWithAnexo(page);

    return right({
      events,
    });
  }
}
