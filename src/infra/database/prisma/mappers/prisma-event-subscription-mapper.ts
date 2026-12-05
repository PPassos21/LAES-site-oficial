import { UniqueEntityID } from "@core/entities/unique-entity-id";
import { EventSubscription } from "@domain/portal/enterprise/entities/event-subscription";
import {
  Prisma,
  EventSubscription as PrismaEventSubscription,
} from "@prisma/client";

export class PrismaEventSubscriptionMapper {
  static toDomain(raw: PrismaEventSubscription): EventSubscription {
    return EventSubscription.create(
      {
        eventId: new UniqueEntityID(raw.eventId),
        name: raw.name,
        email: raw.email,
        phone: raw.phone,
        createdAt: raw.createdAt,
      },
      new UniqueEntityID(raw.id),
    );
  }

  static toPrisma(
    EventSubscription: EventSubscription,
  ): Prisma.EventSubscriptionUncheckedCreateInput {
    return {
      id: EventSubscription.id.toString(),
      eventId: EventSubscription.eventId.toString(),
      name: EventSubscription.name,
      email: EventSubscription.email,
      phone: EventSubscription.phone,
      createdAt: EventSubscription.createdAt,
    };
  }
}
