import { UniqueEntityID } from "@core/entities/unique-entity-id";
import { Event } from "@domain/portal/enterprise/entities/event";
import { Slug } from "@domain/portal/enterprise/entities/value-objects/slug";
import { Prisma, Event as PrismaEvent } from "@prisma/client";

export class PrismaEventMapper {
  static toDomain(raw: PrismaEvent): Event {
    return Event.create(
      {
        title: raw.title,
        slug: Slug.create(raw.slug),
        description: raw.description,
        category: raw.category,
        location: raw.location,
        startAt: raw.startAt,
        speakerName: raw.speaker ? raw.speaker : null,
        vacancies: raw.vacancies ? raw.vacancies : null,
        authorId: new UniqueEntityID(raw.authorId),
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt,
      },
      new UniqueEntityID(raw.id),
    );
  }

  static toPrisma(event: Event): Prisma.EventUncheckedCreateInput {
    return {
      id: event.id.toString(),
      title: event.title,
      slug: event.slug.value,
      description: event.description,
      category: event.category,
      location: event.location,
      startAt: event.startAt,
      speaker: event.speakerName ? event.speakerName : null,
      vacancies: event.vacancies ? event.vacancies : null,
      authorId: event.authorId.toString(),
      createdAt: event.createdAt,
      updatedAt: event.updatedAt,
    };
  }
}
