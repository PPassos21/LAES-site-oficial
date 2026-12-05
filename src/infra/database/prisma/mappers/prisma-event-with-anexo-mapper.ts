import { EventWithAnexo } from "@domain/portal/enterprise/entities/value-objects/event-with-anexo";
import {
  Event as PrismaEvent,
  Attachment as PrismaAttachment,
} from "@prisma/client";
import { UniqueEntityID } from "@core/entities/unique-entity-id";
import { Slug } from "@domain/portal/enterprise/entities/value-objects/slug";

type PrismaEventWithAnexo = PrismaEvent & {
  attachments: PrismaAttachment[];
};

export class PrismaEventWithAnexoMapper {
  static toDomain(raw: PrismaEventWithAnexo): EventWithAnexo {
    return EventWithAnexo.create({
      eventId: new UniqueEntityID(raw.id),
      title: raw.title,
      slug: Slug.create(raw.slug),
      category: raw.category,
      description: raw.description,
      location: raw.location,
      startAt: raw.startAt,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
      speakerName: raw.speaker ? raw.speaker : null,
      vacancies: raw.vacancies ? raw.vacancies : null,
      attachments: raw.attachments.map((attachment) => {
        return {
          id: new UniqueEntityID(attachment.id),
          title: attachment.title,
          url: attachment.url,
          isMain: attachment.isMain,
        };
      }),
    });
  }
}
