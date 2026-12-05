import { Entity } from "@/core/entities/entity";
import { UniqueEntityID } from "@/core/entities/unique-entity-id";

export interface MemberProps {
  name: string;
  email: string;
  password: string;
}

export class Member extends Entity<MemberProps> {
  get name() {
    return this.props.name;
  }

  get email() {
    return this.props.email;
  }

  get password() {
    return this.props.password;
  }

  static create(props: MemberProps, id?: UniqueEntityID) {
    const member = new Member(props, id);

    return member;
  }
}
