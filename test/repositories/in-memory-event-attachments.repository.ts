import { EventAttachmentsRepository } from "@/domain/portal/application/repositories/event-attachments-repository";
import { EventAttachment } from "@/domain/portal/enterprise/entities/event-attachment";

export class InMemoryEventAttachmentsRepository implements EventAttachmentsRepository {
  public items: EventAttachment[] = [];

  async createMany(attachments: EventAttachment[]): Promise<void> {
    this.items.push(...attachments);
  }

  async deleteMany(attachments: EventAttachment[]): Promise<void> {
    const eventAttachments = this.items.filter((item) => {
      return !attachments.some((attachment) => attachment.equals(item));
    });

    this.items = eventAttachments;
  }

  async findManyByEventId(eventId: string) {
    const eventAttachments = this.items.filter(
      (item) => item.eventId.toString() === eventId,
    );

    return eventAttachments;
  }

  async deleteManyByEventId(eventId: string) {
    const eventAttachments = this.items.filter(
      (item) => item.eventId.toString() !== eventId,
    );

    this.items = eventAttachments;
  }
}
