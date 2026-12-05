import { UniqueEntityID } from "@core/entities/unique-entity-id";
import { ValueObject } from "@core/entities/value-object";
import { Slug } from "./slug";

export interface EventAttachmentView {
  id: UniqueEntityID;
  title: string;
  url: string;
  isMain: boolean;
}

export interface EventWithAnexoProps {
  eventId: UniqueEntityID;
  title: string;
  slug: Slug;
  description: string;
  category: string;
  startAt: Date;
  location: string;
  speakerName?: string | null;
  vacancies?: number | null;
  attachments: EventAttachmentView[];
  createdAt: Date;
  updatedAt?: Date | null;
}

export class EventWithAnexo extends ValueObject<EventWithAnexoProps> {
  get eventId() {
    return this.props.eventId;
  }

  get title() {
    return this.props.title;
  }

  get slug() {
    return this.props.slug;
  }

  get description() {
    return this.props.description;
  }

  get category() {
    return this.props.category;
  }

  get startAt() {
    return this.props.startAt;
  }

  get isPast() {
    return this.startAt < new Date();
  }

  get location() {
    return this.props.location;
  }

  get speakerName() {
    return this.props.speakerName;
  }

  get vacancies() {
    return this.props.vacancies;
  }

  get attachments() {
    return this.props.attachments;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }

  static create(props: EventWithAnexoProps) {
    return new EventWithAnexo(props);
  }
}
