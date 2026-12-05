import { UniqueEntityID } from "@/core/entities/unique-entity-id";
import { Either, right } from "@core/either";
import { Injectable } from "@nestjs/common";
import { EventsRepository } from "../../repositories/events-repository";
import { Event } from "@domain/portal/enterprise/entities/event";
import { EventAttachment } from "@domain/portal/enterprise/entities/event-attachment";
import { EventAttachmentList } from "@domain/portal/enterprise/entities/event-attachment-list";

interface CreateEventControllerRequest {
  authorId: string;
  title: string;
  description: string;
  category: string;
  location: string;
  startAt: string;
  speakerName?: string | null;
  vacancies?: number | null;
  attachmentsIds: string[];
  mainAttachmentId?: string | null;
}

type CreateEventControllerResponse = Either<null, { event: Event }>;

@Injectable()
export class CreateEventUseCase {
  constructor(private eventsRepository: EventsRepository) {}

  async execute({
    authorId,
    category,
    description,
    location,
    startAt,
    title,
    speakerName,
    vacancies,
    attachmentsIds,
    mainAttachmentId,
  }: CreateEventControllerRequest): Promise<CreateEventControllerResponse> {
    const event = Event.create({
      authorId: new UniqueEntityID(authorId),
      category,
      description,
      title,
      location,
      startAt: new Date(startAt),
      speakerName,
      vacancies,
    });

    const eventAttachments = attachmentsIds.map((attachmentId) => {
      return EventAttachment.create({
        attachmentId: new UniqueEntityID(attachmentId),
        eventId: event.id,
        isMain: attachmentId === mainAttachmentId,
      });
    });

    event.attachments = new EventAttachmentList(eventAttachments);

    await this.eventsRepository.create(event);

    return right({
      event,
    });
  }
}
