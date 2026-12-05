import { Entity } from "@/core/entities/entity";
import { UniqueEntityID } from "@/core/entities/unique-entity-id";

export interface EventAttachmentProps {
  eventId: UniqueEntityID;
  attachmentId: UniqueEntityID;
  isMain: boolean;
}

export class EventAttachment extends Entity<EventAttachmentProps> {
  get eventId() {
    return this.props.eventId;
  }

  get attachmentId() {
    return this.props.attachmentId;
  }

  get isMain() {
    return this.props.isMain;
  }

  static create(props: EventAttachmentProps, id?: UniqueEntityID) {
    const eventAttachment = new EventAttachment(props, id);

    return eventAttachment;
  }
}
