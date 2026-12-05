import { MembersRepository } from "@/domain/portal/application/repositories/members-repository";
import { Member } from "@/domain/portal/enterprise/entities/member";

export class InMemoryMembersRepository implements MembersRepository {
  public items: Member[] = [];

  async findByEmail(email: string): Promise<Member | null> {
    const member = this.items.find((item) => item.email === email);

    if (!member) {
      return null;
    }

    return member;
  }
  async create(member: Member): Promise<void> {
    this.items.push(member);
  }
}
