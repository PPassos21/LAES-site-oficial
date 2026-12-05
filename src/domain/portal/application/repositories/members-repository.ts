import { Member } from "../../enterprise/entities/member";

export abstract class MembersRepository {
  abstract findByEmail(email: string): Promise<Member | null>;
  abstract create(member: Member): Promise<void>;
}
