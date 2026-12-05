import { Either, left, right } from "@/core/either";
import { EventSubscriptionsRepository } from "../../repositories/event-subscriptions-repository";
import { EventsRepository } from "../../repositories/events-repository";
import { EventSubscription } from "../../../enterprise/entities/event-subscription";
import { UniqueEntityID } from "@/core/entities/unique-entity-id";
import { ResourceNotFoundError } from "@domain/portal/application/errors/resource-not-found-error";
import { EmailAlreadyRegisteredError } from "../../errors/email-already-registered-error";
import { EventIsFullError } from "../../errors/event-is-full-error";
import { Injectable } from "@nestjs/common";

export interface SubscribeToEventUseCaseRequest {
  eventId: string;
  name: string;
  email: string;
  phone: string;
}

type SubscribeToEventUseCaseResponse = Either<
  ResourceNotFoundError | EmailAlreadyRegisteredError | EventIsFullError,
  { subscription: EventSubscription }
>;

@Injectable()
export class SubscribeToEventUseCase {
  constructor(
    private eventSubscriptionsRepository: EventSubscriptionsRepository,
    private eventsRepository: EventsRepository,
  ) {}

  async execute({
    eventId,
    email,
    name,
    phone,
  }: SubscribeToEventUseCaseRequest): Promise<SubscribeToEventUseCaseResponse> {
    const isEventExisting = await this.eventsRepository.findById(eventId);

    if (!isEventExisting) {
      return left(new ResourceNotFoundError());
    }

    const isEmailAlreadyRegistered =
      await this.eventSubscriptionsRepository.findByEventIdAndEmail(
        eventId,
        email,
      );

    if (isEmailAlreadyRegistered) {
      return left(new EmailAlreadyRegisteredError());
    }

    const registrationsCount =
      await this.eventSubscriptionsRepository.countByEventId(eventId);

    if (
      isEventExisting.vacancies &&
      registrationsCount >= isEventExisting.vacancies
    ) {
      return left(new EventIsFullError());
    }

    const subscription = EventSubscription.create({
      eventId: new UniqueEntityID(eventId),
      name,
      email,
      phone,
    });

    await this.eventSubscriptionsRepository.create(subscription);

    return right({
      subscription,
    });
  }
}
