import { EventWithAnexo } from "@domain/portal/enterprise/entities/value-objects/event-with-anexo";

export class EventWithAnexoPresenter {
  static toHttp(eventWithAnexo: EventWithAnexo) {
    return {
      eventId: eventWithAnexo.eventId.toString(),
      title: eventWithAnexo.title,
      slug: eventWithAnexo.slug.value,
      description: eventWithAnexo.description,
      category: eventWithAnexo.category,
      startAt: eventWithAnexo.startAt,
      isPast: eventWithAnexo.isPast,
      location: eventWithAnexo.location,
      speakerName: eventWithAnexo.speakerName,
      vacancies: eventWithAnexo.vacancies,
      createdAt: eventWithAnexo.createdAt,
      updatedAt: eventWithAnexo.updatedAt,
      attachments: eventWithAnexo.attachments.map((attachment) => ({
        id: attachment.id.toString(),
        title: attachment.title,
        url: attachment.url,
        isMain: attachment.isMain,
      })),
    };
  }
}
