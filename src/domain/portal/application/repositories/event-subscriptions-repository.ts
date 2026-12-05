import { EventSubscription } from "../../enterprise/entities/event-subscription";

export abstract class EventSubscriptionsRepository {
  abstract findById(id: string): Promise<EventSubscription | null>;
  abstract findByEventIdAndEmail(
    eventId: string,
    email: string,
  ): Promise<EventSubscription | null>;
  abstract countByEventId(eventId: string): Promise<number>;
  abstract findManyByEventId(
    eventId: string,
    page: number,
  ): Promise<EventSubscription[]>;
  abstract create(subscription: EventSubscription): Promise<void>;
  abstract deleteById(id: string): Promise<void>;
}
