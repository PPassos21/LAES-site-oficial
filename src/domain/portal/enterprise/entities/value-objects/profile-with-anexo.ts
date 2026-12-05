import { UniqueEntityID } from "@/core/entities/unique-entity-id";
import { ValueObject } from "@/core/entities/value-object";
export interface ProfileWithAnexoProps {
  profileId: UniqueEntityID;
  authorId: UniqueEntityID;
  name: string;
  position: string;
  attachment: {
    id: UniqueEntityID;
    title: string;
    url: string;
  };
  createdAt: Date;
  updatedAt?: Date | null;
}
export class ProfileWithAnexo extends ValueObject<ProfileWithAnexoProps> {
  get profileId() {
    return this.props.profileId;
  }

  get authorId() {
    return this.props.authorId;
  }

  get name() {
    return this.props.name;
  }

  get position() {
    return this.props.position;
  }

  get attachment() {
    return this.props.attachment;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }

  static create(props: ProfileWithAnexoProps) {
    return new ProfileWithAnexo(props);
  }
}