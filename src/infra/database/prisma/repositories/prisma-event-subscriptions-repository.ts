import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma.service";
import { EventSubscription } from "@domain/portal/enterprise/entities/event-subscription";
import { PrismaEventSubscriptionMapper } from "../mappers/prisma-event-subscription-mapper";
import { EventSubscriptionsRepository } from "@domain/portal/application/repositories/event-subscriptions-repository";

@Injectable()
export class PrismaEventSubscriptionsRepository implements EventSubscriptionsRepository {
  constructor(private prisma: PrismaService) {}

  async findById(id: string): Promise<EventSubscription | null> {
    const subscription = await this.prisma.eventSubscription.findUnique({
      where: {
        id,
      },
    });

    if (!subscription) {
      return null;
    }

    return PrismaEventSubscriptionMapper.toDomain(subscription);
  }

  async findByEventIdAndEmail(
    eventId: string,
    email: string,
  ): Promise<EventSubscription | null> {
    const subscription = await this.prisma.eventSubscription.findFirst({
      where: {
        eventId,
        email,
      },
    });

    if (!subscription) {
      return null;
    }

    return PrismaEventSubscriptionMapper.toDomain(subscription);
  }

  async countByEventId(eventId: string): Promise<number> {
    const count = await this.prisma.eventSubscription.count({
      where: {
        eventId,
      },
    });
    return count;
  }

  async findManyByEventId(
    eventId: string,
    page: number,
  ): Promise<EventSubscription[]> {
    const subscription = await this.prisma.eventSubscription.findMany({
      where: {
        eventId,
      },
      skip: (page - 1) * 10,
      take: 10,
    });

    return subscription.map(PrismaEventSubscriptionMapper.toDomain);
  }

  async create(subscription: EventSubscription): Promise<void> {
    const data = await PrismaEventSubscriptionMapper.toPrisma(subscription);

    await this.prisma.eventSubscription.create({
      data,
    });
  }

  async deleteById(id: string): Promise<void> {
    await this.prisma.eventSubscription.delete({
      where: {
        id,
      },
    });
  }
}
