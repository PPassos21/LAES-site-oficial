import { EventsRepository } from "@/domain/portal/application/repositories/events-repository";
import { Event } from "@/domain/portal/enterprise/entities/event";
import { InMemoryEventAttachmentsRepository } from "./in-memory-event-attachments.repository";
import { EventWithAnexo } from "@domain/portal/enterprise/entities/value-objects/event-with-anexo";
import { InMemoryAttachmentsRepository } from "./in-memory-attachment-repository";

export class InMemoryEventsRepository implements EventsRepository {
  constructor(
    private inMemoryEventAttachmentsRepository: InMemoryEventAttachmentsRepository,
    private inMemoryAttachmentsRepository: InMemoryAttachmentsRepository,
  ) {}

  public items: Event[] = [];

  async findById(id: string): Promise<Event | null> {
    const event = this.items.find((item) => item.id.toString() === id);

    if (!event) {
      return null;
    }

    return event;
  }

  // Método auxiliar para evitar duplicação de código
  private mapToEventWithAnexo(event: Event): EventWithAnexo {
    const eventAttachments =
      this.inMemoryEventAttachmentsRepository.items.filter((item) =>
        item.eventId.equals(event.id),
      );

    const attachments = eventAttachments.map((eventAttachment) => {
      const attachment = this.inMemoryAttachmentsRepository.items.find((item) =>
        item.id.equals(eventAttachment.attachmentId),
      );

      if (!attachment) {
        throw new Error(
          `Attachment ${eventAttachment.attachmentId.toString()} missing.`,
        );
      }

      return {
        id: attachment.id,
        title: attachment.title,
        url: attachment.url,
        isMain: eventAttachment.isMain,
      };
    });

    return EventWithAnexo.create({
      eventId: event.id,
      title: event.title,
      slug: event.slug,
      description: event.description,
      category: event.category,
      location: event.location,
      startAt: event.startAt,
      speakerName: event.speakerName,
      vacancies: event.vacancies,
      createdAt: event.createdAt,
      updatedAt: event.updatedAt,
      attachments,
    });
  }

  async findBySlugWithAnexos(slug: string): Promise<EventWithAnexo | null> {
    const event = this.items.find((item) => item.slug.value === slug);
    if (!event) return null;

    return this.mapToEventWithAnexo(event);
  }

  async findByIdWithAnexos(id: string): Promise<EventWithAnexo | null> {
    const event = this.items.find((item) => item.id.toString() === id);
    if (!event) return null;

    return this.mapToEventWithAnexo(event);
  }

  async findManyRecentWithAnexo(page: number): Promise<EventWithAnexo[]> {
    const events = this.items
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice((page - 1) * 20, page * 20);

    return events.map((event) => this.mapToEventWithAnexo(event));
  }

  async findUpComingWithAnexo(page: number): Promise<EventWithAnexo[]> {
    const events = this.items
      .filter((item) => item.startAt > new Date())
      .sort((a, b) => a.startAt.getTime() - b.startAt.getTime())
      .slice((page - 1) * 20, page * 20);

    return events.map((event) => this.mapToEventWithAnexo(event));
  }

  async findPastWithAnexo(page: number): Promise<EventWithAnexo[]> {
    const events = this.items
      .filter((item) => item.startAt < new Date())
      .sort((a, b) => b.startAt.getTime() - a.startAt.getTime())
      .slice((page - 1) * 20, page * 20);

    return events.map((event) => this.mapToEventWithAnexo(event));
  }

  async create(event: Event): Promise<void> {
    this.items.push(event);

    this.inMemoryEventAttachmentsRepository.createMany(
      event.attachments.getItems(),
    );
  }

  async save(event: Event): Promise<void> {
    const itemIndex = this.items.findIndex((item) => item.id === event.id);

    this.items[itemIndex] = event;

    this.inMemoryEventAttachmentsRepository.createMany(
      event.attachments.getNewItems(),
    );

    this.inMemoryEventAttachmentsRepository.deleteMany(
      event.attachments.getRemovedItems(),
    );
  }

  async delete(event: Event): Promise<void> {
    const itemIndex = this.items.findIndex((item) => item.id === event.id);

    this.items.splice(itemIndex, 1);

    this.inMemoryEventAttachmentsRepository.deleteManyByEventId(
      event.id.toString(),
    );
  }
}
