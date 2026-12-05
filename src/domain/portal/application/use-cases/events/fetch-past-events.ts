import { Either, right } from "@/core/either";
import { EventWithAnexo } from "@domain/portal/enterprise/entities/value-objects/event-with-anexo";
import { Injectable } from "@nestjs/common";
import { EventsRepository } from "../../repositories/events-repository";

interface FetchPastEventsUseCaseRequest {
  page: number;
}

type FetchPastEventsUseCaseResponse = Either<null, { events: EventWithAnexo[] }>;

@Injectable()
export class FetchPastEventsUseCase {
  constructor(private eventsRepository: EventsRepository) {}

  async execute({
    page,
  }: FetchPastEventsUseCaseRequest): Promise<FetchPastEventsUseCaseResponse> {
    const events = await this.eventsRepository.findPastWithAnexo(page);

    return right({
      events,
    });
  }
}
