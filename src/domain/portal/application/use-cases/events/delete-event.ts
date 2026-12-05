import { Either, left, right } from "@/core/either";
import { EventsRepository } from "../../repositories/events-repository";
import { ResourceNotFoundError } from "@domain/portal/application/errors/resource-not-found-error";
import { Injectable } from "@nestjs/common";

interface DeleteEventUseCaseRequest {
  eventId: string;
}

type DeleteEventUseCaseResponse = Either<ResourceNotFoundError, null>;

@Injectable()
export class DeleteEventUseCase {
  constructor(private eventsRepository: EventsRepository) {}

  async execute({
    eventId,
  }: DeleteEventUseCaseRequest): Promise<DeleteEventUseCaseResponse> {
    const event = await this.eventsRepository.findById(eventId);

    if (!event) {
      return left(new ResourceNotFoundError());
    }

    await this.eventsRepository.delete(event);

    return right(null);
  }
}
