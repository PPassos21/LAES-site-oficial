import { EventSubscription } from "@domain/portal/enterprise/entities/event-subscription";

export class SubscriptionPresenter {
  static toHttp(subscriptions: EventSubscription) {
    return {
      id: subscriptions.id.toString(),
      eventId: subscriptions.eventId.toString(),
      name: subscriptions.name,
      email: subscriptions.email,
      phone: subscriptions.phone,
      createdAt: subscriptions.createdAt,
    };
  }
}
