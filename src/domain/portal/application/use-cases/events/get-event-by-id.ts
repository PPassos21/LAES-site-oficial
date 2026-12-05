import { Either, left, right } from "@/core/either"
import { ResourceNotFoundError } from "@domain/portal/application/errors/resource-not-found-error";
import { Injectable } from "@nestjs/common";
import { EventWithAnexo } from "@domain/portal/enterprise/entities/value-objects/event-with-anexo";
import { EventsRepository } from "../../repositories/events-repository";

interface GetEventByIdUseCaseRequest {
  eventId: string;
}

type GetEventByIdUseCaseResponse = Either<
  ResourceNotFoundError,
  { event: EventWithAnexo }
>;

@Injectable()
export class GetEventByIdUseCase {
  constructor(private eventsRepository: EventsRepository) {}

  async execute({
    eventId,
  }: GetEventByIdUseCaseRequest): Promise<GetEventByIdUseCaseResponse> {
    const event = await this.eventsRepository.findByIdWithAnexos(eventId);

    if (!event) {
      return left(new ResourceNotFoundError());
    }

    return right({
      event,
    });
  }
}
