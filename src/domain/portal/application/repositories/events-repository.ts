import { EventWithAnexo } from "@domain/portal/enterprise/entities/value-objects/event-with-anexo";
import { Event } from "../../enterprise/entities/event";

export abstract class EventsRepository {
  abstract findById(id: string): Promise<Event | null>;

  abstract findByIdWithAnexos(id: string): Promise<EventWithAnexo | null>;
  abstract findBySlugWithAnexos(slug: string): Promise<EventWithAnexo | null>;
  abstract findManyRecentWithAnexo(page: number): Promise<EventWithAnexo[]>;
  abstract findUpComingWithAnexo(page: number): Promise<EventWithAnexo[]>;
  abstract findPastWithAnexo(page: number): Promise<EventWithAnexo[]>;

  abstract create(event: Event): Promise<void>;
  abstract save(event: Event): Promise<void>;
  abstract delete(event: Event): Promise<void>;
}
