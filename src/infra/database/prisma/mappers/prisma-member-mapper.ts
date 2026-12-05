import { UniqueEntityID } from "@core/entities/unique-entity-id";
import { Member } from "@domain/portal/enterprise/entities/member";
import { Prisma, User as PrismaUser } from "@prisma/client";

export class PrismaMemberMapper {
  static toDomain(raw: PrismaUser): Member {
    return Member.create(
      {
        name: raw.name,
        email: raw.email,
        password: raw.password,
      },
      new UniqueEntityID(raw.id),
    );
  }

  static toPrisma(member: Member): Prisma.UserUncheckedCreateInput {
    return {
      id: member.id.toString(),
      name: member.name,
      email: member.email,
      password: member.password,
    };
  }
}
