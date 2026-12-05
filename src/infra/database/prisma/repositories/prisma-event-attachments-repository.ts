import { EventAttachmentsRepository } from "@domain/portal/application/repositories/event-attachments-repository";
import { EventAttachment } from "@domain/portal/enterprise/entities/event-attachment";
import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma.service";
import { PrismaEventAttachmentMapper } from "../mappers/prisma-event-attachment-mapper";

@Injectable()
export class PrismaEventAttachmentsRepository implements EventAttachmentsRepository {
  constructor(private prisma: PrismaService) {}

  async createMany(attachments: EventAttachment[]): Promise<void> {
    if (attachments.length === 0) {
      return;
    }

    await Promise.all(
      attachments.map((attachment) => {
        return this.prisma.attachment.update({
          where: {
            id: attachment.attachmentId.toString(),
          },
          data: {
            eventId: attachment.eventId.toString(),
            isMain: attachment.isMain
          },
        });
      }),
    );
  }

  async deleteMany(attachments: EventAttachment[]): Promise<void> {
    if (attachments.length === 0) {
      return;
    }

    const attachmentIds = attachments.map((attachment) => {
      return attachment.attachmentId.toString();
    });

    await this.prisma.attachment.deleteMany({
      where: {
        id: {
          in: attachmentIds,
        },
      },
    });
  }

  async findManyByEventId(eventId: string): Promise<EventAttachment[]> {
    const eventAttachments = await this.prisma.attachment.findMany({
      where: {
        eventId,
      },
    });

    return eventAttachments.map(PrismaEventAttachmentMapper.toDomain);
  }

  async deleteManyByEventId(eventId: string): Promise<void> {
    await this.prisma.attachment.deleteMany({
      where: {
        eventId,
      },
    });
  }
}
