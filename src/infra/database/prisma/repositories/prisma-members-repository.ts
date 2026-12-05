import { MembersRepository } from "@domain/portal/application/repositories/members-repository";
import { Member } from "@domain/portal/enterprise/entities/member";
import { PrismaService } from "../prisma.service";
import { PrismaMemberMapper } from "../mappers/prisma-member-mapper";
import { Injectable } from "@nestjs/common";

@Injectable()
export class PrismaMembersRepository implements MembersRepository {
  constructor(private prisma: PrismaService) {}

  async findByEmail(email: string): Promise<Member | null> {
    const member = await this.prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (!member) {
      return null;
    }

    return PrismaMemberMapper.toDomain(member);
  }

  async create(member: Member): Promise<void> {
    const data = PrismaMemberMapper.toPrisma(member);

    await this.prisma.user.create({
      data,
    });
  }
}
