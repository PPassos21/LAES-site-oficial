import { UniqueEntityID } from "@/core/entities/unique-entity-id";
import {
  Member,
  MemberProps,
} from "@/domain/portal/enterprise/entities/member";
import { faker } from "@faker-js/faker";
import { PrismaMemberMapper } from "@infra/database/prisma/mappers/prisma-member-mapper";
import { PrismaService } from "@infra/database/prisma/prisma.service";
import { Injectable } from "@nestjs/common";

export function makeMember(
  override: Partial<MemberProps> = {},
  id?: UniqueEntityID,
) {
  const member = Member.create(
    {
      name: faker.person.firstName(),
      email: faker.internet.email(),
      password: faker.internet.password(),
      ...override,
    },
    id,
  );

  return member;
}

@Injectable()
export class MemberFactory {
  constructor(private prisma: PrismaService) {}

  async makePrismaMember(data: Partial<MemberProps> = {}): Promise<Member> {
    const member = makeMember(data);

    await this.prisma.user.create({
      data: PrismaMemberMapper.toPrisma(member),
    });

    return member;
  }
}
