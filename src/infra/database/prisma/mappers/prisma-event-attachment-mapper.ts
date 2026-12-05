import { UniqueEntityID } from "@core/entities/unique-entity-id";
import { EventAttachment } from "@domain/portal/enterprise/entities/event-attachment";
import {  Attachment as PrismaAttachment } from "@prisma/client";

export class PrismaEventAttachmentMapper {
  static toDomain(raw: PrismaAttachment): EventAttachment {
    if (!raw.eventId) {
      throw new Error("Invalid attachment type");
    }

    return EventAttachment.create({
      attachmentId: new UniqueEntityID(raw.id),
      eventId: new UniqueEntityID(raw.eventId),
      isMain: raw.isMain
    });
  }

}
