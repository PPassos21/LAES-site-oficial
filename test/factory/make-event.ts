import { UniqueEntityID } from "@/core/entities/unique-entity-id";
import { Event, EventProps } from "@/domain/portal/enterprise/entities/event";
import { faker } from "@faker-js/faker";
import { PrismaEventMapper } from "@infra/database/prisma/mappers/prisma-event-mapper";
import { PrismaService } from "@infra/database/prisma/prisma.service";
import { Injectable } from "@nestjs/common";

export function makeEvent(
  override: Partial<EventProps> = {},
  id?: UniqueEntityID,
) {
  const event = Event.create(
    {
      authorId: new UniqueEntityID(),
      title: faker.book.title(),
      description: faker.book.format(),
      category: faker.book.genre(),
      location: faker.location.city(),
      startAt: new Date(),
      ...override,
    },
    id,
  );

  return event;
}

@Injectable()
export class EventFactory {
  constructor(private prisma: PrismaService) {}

  async makePrismaEvent(data: Partial<EventProps> = {}): Promise<Event> {
    const event = makeEvent(data);

    await this.prisma.event.create({
      data: PrismaEventMapper.toPrisma(event),
    });

    return event;
  }
}
