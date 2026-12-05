import { Entity } from "@/core/entities/entity";
import { UniqueEntityID } from "@/core/entities/unique-entity-id";
import { EventAttachmentList } from "./event-attachment-list";
import { Optional } from "@/core/types/optional";
import { Slug } from "./value-objects/slug";

export interface EventProps {
  authorId: UniqueEntityID;
  title: string;
  slug: Slug;
  description: string;
  category: string;
  startAt: Date;
  location: string;
  speakerName?: string | null;
  vacancies?: number | null;
  attachments: EventAttachmentList;
  createdAt: Date;
  updatedAt?: Date | null;
}

export class Event extends Entity<EventProps> {
  get authorId() {
    return this.props.authorId;
  }

  get title() {
    return this.props.title;
  }

  get slug() {
    return this.props.slug;
  }

  set title(title: string) {
    this.props.title = title;
    this.props.slug = Slug.createFromText(this.props.title);
    this.touch();
  }

  get description() {
    return this.props.description;
  }

  set description(description: string) {
    this.props.description = description;
    this.touch();
  }

  get category() {
    return this.props.category;
  }

  set category(category: string) {
    this.props.category = category;
    this.touch();
  }

  get startAt() {
    return this.props.startAt;
  }

  set startAt(startAt: Date) {
    this.props.startAt = startAt;
    this.touch();
  }

  get location() {
    return this.props.location;
  }

  set location(location: string) {
    this.props.location = location;
    this.touch();
  }

  get speakerName() {
    return this.props.speakerName;
  }

  set speakerName(speakerName: string | undefined | null) {
    this.props.speakerName = speakerName;
    this.touch();
  }

  get vacancies() {
    return this.props.vacancies;
  }

  set vacancies(vacancies: number | undefined | null) {
    this.props.vacancies = vacancies;
    this.touch();
  }

  get attachments() {
    return this.props.attachments;
  }

  set attachments(attachments: EventAttachmentList) {
    this.props.attachments = attachments;
    this.touch();
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }

  private touch() {
    return (this.props.updatedAt = new Date());
  }

  static create(
    props: Optional<EventProps, "createdAt" | "slug" | "attachments">,
    id?: UniqueEntityID,
  ) {
    const event = new Event(
      {
        ...props,
        slug: props.slug ?? Slug.createFromText(props.title),
        attachments: props.attachments ?? new EventAttachmentList(),
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );

    return event;
  }
}
