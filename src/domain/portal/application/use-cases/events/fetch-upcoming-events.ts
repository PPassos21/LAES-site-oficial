import { Either, right } from "@/core/either";
import { EventWithAnexo } from "@domain/portal/enterprise/entities/value-objects/event-with-anexo";
import { Injectable } from "@nestjs/common";
import { EventsRepository } from "../../repositories/events-repository";

interface FetchUpcomingEventsUseCaseRequest {
  page: number;
}

type FetchUpcomingEventsUseCaseResponse = Either<
  null,
  { events: EventWithAnexo[] }
>;

@Injectable()
export class FetchUpcomingEventsUseCase {
  constructor(private eventsRepository: EventsRepository) {}

  async execute({
    page,
  }: FetchUpcomingEventsUseCaseRequest): Promise<FetchUpcomingEventsUseCaseResponse> {
    const events = await this.eventsRepository.findUpComingWithAnexo(page);

    return right({
      events,
    });
  }
}
