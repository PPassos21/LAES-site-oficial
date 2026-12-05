import { Event } from "@domain/portal/enterprise/entities/event";
import { Either, left, right } from "@/core/either";
import { Injectable } from "@nestjs/common";
import { EventsRepository } from "../../repositories/events-repository";
import { EventAttachmentsRepository } from "../../repositories/event-attachments-repository";
import { EventAttachmentList } from "@domain/portal/enterprise/entities/event-attachment-list";
import { EventAttachment } from "@domain/portal/enterprise/entities/event-attachment";
import { UniqueEntityID } from "@core/entities/unique-entity-id";
import { ResourceNotFoundError } from "../../errors/resource-not-found-error";

interface EditEventUseCaseRequest {
  eventId: string;
  title?: string;
  description?: string;
  category?: string;
  location?: string;
  startAt?: string;
  speakerName?: string | null;
  vacancies?: number | null;
  attachmentsIds: string[];
  mainAttachmentId?: string | null;
}

type EditEventUseCaseResponse = Either<ResourceNotFoundError, { event: Event }>;

@Injectable()
export class EditEventUseCase {
  constructor(
    private eventsRepository: EventsRepository,
    private eventAttachmentsRepository: EventAttachmentsRepository,
  ) {}

  async execute({
    eventId,
    title,
    description,
    category,
    location,
    speakerName,
    startAt,
    vacancies,
    attachmentsIds,
    mainAttachmentId,
  }: EditEventUseCaseRequest): Promise<EditEventUseCaseResponse> {
    const event = await this.eventsRepository.findById(eventId);

    if (!event) {
      return left(new ResourceNotFoundError());
    }
    const currentEventAttachment =
      await this.eventAttachmentsRepository.findManyByEventId(eventId);

    const eventAttachmentList = new EventAttachmentList(currentEventAttachment);

    const newList = attachmentsIds.map((attachmentsId) => {
      const isMain = attachmentsId === mainAttachmentId;

      const existing = currentEventAttachment.find(
        (a) => a.attachmentId.toString() === attachmentsId,
      );

      if (existing) {
        return EventAttachment.create(
          {
            eventId: event.id,
            attachmentId: new UniqueEntityID(attachmentsId),
            isMain,
          },
          existing.id,
        );
      }

      return EventAttachment.create({
        eventId: event.id,
        attachmentId: new UniqueEntityID(attachmentsId),
        isMain,
      });
    });

    eventAttachmentList.update(newList);

    event.title = title ?? event.title;
    event.description = description ?? event.description;
    event.category = category ?? event.category;
    event.location = location ?? event.location;
    event.speakerName =
      speakerName !== undefined ? speakerName : event.speakerName;
    event.vacancies = vacancies !== undefined ? vacancies : event.vacancies;
    event.attachments = eventAttachmentList;

    if (startAt) {
      event.startAt = new Date(startAt);
    }

    await this.eventsRepository.save(event);

    return right({ event });
  }
}
