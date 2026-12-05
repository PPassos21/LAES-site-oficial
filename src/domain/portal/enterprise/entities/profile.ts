import { Entity } from "@/core/entities/entity";
import { UniqueEntityID } from "@/core/entities/unique-entity-id";
import { Optional } from "@/core/types/optional";

export interface ProfileProps {
  authorId: UniqueEntityID;
  name: string;
  position: string;
  attachmentId: UniqueEntityID;
  createdAt: Date;
  updatedAt?: Date | null;
}

export class Profile extends Entity<ProfileProps> {
  get authorId() {
    return this.props.authorId;
  }

  get name() {
    return this.props.name;
  }

  set name(name: string) {
    this.props.name = name;
    this.touch();
  }

  get position() {
    return this.props.position;
  }

  set position(position: string) {
    this.props.position = position;
    this.touch();
  }

  get attachmentId() {
    return this.props.attachmentId;
  }

  set attachmentId(attachmentId: UniqueEntityID) {
    this.props.attachmentId = attachmentId;
    this.touch();
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }

  private touch() {
    this.props.updatedAt = new Date();
  }

  static create(
    props: Optional<ProfileProps, "createdAt">,
    id?: UniqueEntityID,
  ) {
    const profile = new Profile(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );

    return profile;
  }
}
