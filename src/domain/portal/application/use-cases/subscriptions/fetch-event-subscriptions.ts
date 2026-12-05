import { Either, left, right } from "@/core/either";
import { Injectable } from "@nestjs/common";
import { ResourceNotFoundError } from "../../errors/resource-not-found-error";
import { EventSubscriptionsRepository } from "../../repositories/event-subscriptions-repository";
import { EventsRepository } from "../../repositories/events-repository";
import { EventSubscription } from "@domain/portal/enterprise/entities/event-subscription";

interface FetchEventSubscriptionsUseCaseRequest {
  eventId: string;
  page: number;
}

type FetchEventSubscriptionsUseCaseResponse = Either<
  ResourceNotFoundError,
  { subscriptions: EventSubscription[] }
>;

@Injectable()
export class FetchEventSubscriptionsUseCase {
  constructor(
    private eventSubscriptionsRepository: EventSubscriptionsRepository,
    private eventsRepository: EventsRepository,
  ) {}

  async execute({
    eventId,
    page,
  }: FetchEventSubscriptionsUseCaseRequest): Promise<FetchEventSubscriptionsUseCaseResponse> {
    const event = await this.eventsRepository.findById(eventId);

    if (!event) {
      return left(new ResourceNotFoundError());
    }

    const subscriptions =
      await this.eventSubscriptionsRepository.findManyByEventId(eventId, page);

    return right({
      subscriptions,
    });
  }
}
