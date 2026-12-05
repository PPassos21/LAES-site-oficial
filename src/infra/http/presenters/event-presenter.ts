import { Event } from "@domain/portal/enterprise/entities/event";

export class EventPresenter {
  static toHttp(event: Event) {
    return {
      id: event.id.toString(),
      title: event.title,
      slug: event.slug.value,
      description: event.description,
      category: event.category,
      startAt: event.startAt,
      location: event.location,
      vacancies: event.vacancies
    };
  }
}
