import { EventSubscription } from "@domain/portal/enterprise/entities/event-subscription";
import { EventSubscriptionsRepository } from "@domain/portal/application/repositories/event-subscriptions-repository";

export class InMemoryEventSubscriptionsRepository implements EventSubscriptionsRepository {
  public items: EventSubscription[] = [];

  async findById(id: string): Promise<EventSubscription | null> {
    const subscription = this.items.find((item) => item.id.toString() === id);

    if (!subscription) {
      return null;
    }

    return subscription;
  }

  async findByEventIdAndEmail(
    eventId: string,
    email: string,
  ): Promise<EventSubscription | null> {
    const registration = this.items.find(
      (item) => item.eventId.toString() === eventId && item.email === email,
    );

    if (!registration) {
      return null;
    }

    return registration;
  }

  async countByEventId(eventId: string): Promise<number> {
    return this.items.filter((item) => item.eventId.toString() === eventId)
      .length;
  }

  async findManyByEventId(
    eventId: string,
    page: number,
  ): Promise<EventSubscription[]> {
    return this.items
      .filter((item) => item.eventId.toString() === eventId)
      .slice((page - 1) * 20, page * 20);
  }

  async deleteById(id: string): Promise<void> {
    const subscriptionIndex = this.items.findIndex(
      (item) => item.id.toString() === id,
    );

    if (subscriptionIndex >= 0) {
      this.items.splice(subscriptionIndex, 1);
    }
  }

  async create(registration: EventSubscription): Promise<void> {
    this.items.push(registration);
  }
}
