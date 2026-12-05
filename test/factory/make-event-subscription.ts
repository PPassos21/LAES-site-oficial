import { UniqueEntityID } from "@/core/entities/unique-entity-id";
import { EventSubscription, EventSubscriptionProps } from "@domain/portal/enterprise/entities/event-subscription";

import { faker } from "@faker-js/faker";
import { PrismaEventSubscriptionMapper } from "@infra/database/prisma/mappers/prisma-event-subscription-mapper";
import { PrismaService } from "@infra/database/prisma/prisma.service";
import { Injectable } from "@nestjs/common";

export function makeSubscription(
  override: Partial<EventSubscriptionProps> = {},
  id?: UniqueEntityID,
) {
  const registration = EventSubscription.create(
    {
     eventId: new UniqueEntityID(),
      name: faker.person.firstName(),
      email: faker.internet.email(),
      phone: faker.phone.number({ style: "national" }),
      ...override,
    },
    id,
  );

  return registration;
}

@Injectable()
export class SubscriptionFactory {
  constructor(private prisma: PrismaService) {}

  async makePrismaSubscription(data: Partial<EventSubscriptionProps> = {}): Promise<EventSubscription> {
    const eventSubscription = makeSubscription(data);

    await this.prisma.eventSubscription.create({
      data: PrismaEventSubscriptionMapper.toPrisma(eventSubscription),
    });

    return eventSubscription;
  }
}
