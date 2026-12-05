import { UniqueEntityID } from "@/core/entities/unique-entity-id";
import {
  Profile,
  ProfileProps,
} from "@/domain/portal/enterprise/entities/profile";
import { faker } from "@faker-js/faker";
import { PrismaProfileMapper } from "@infra/database/prisma/mappers/prisma-profile-mapper";
import { PrismaService } from "@infra/database/prisma/prisma.service";
import { Injectable } from "@nestjs/common";

export function makeProfile(
  override: Partial<ProfileProps> = {},
  id?: UniqueEntityID,
) {
  const profile = Profile.create(
    {
      authorId: new UniqueEntityID(),
      name: faker.person.firstName(),
      position: faker.person.jobArea(),
      attachmentId: new UniqueEntityID(),
      ...override,
    },
    id,
  );

  return profile;
}

@Injectable()
export class ProfileFactory {
  constructor(private prisma: PrismaService) {}

  async makePrismaProfile(data: Partial<ProfileProps> = {}): Promise<Profile> {
    const profile = makeProfile(data);

    await this.prisma.profile.create({
      data: PrismaProfileMapper.toPrisma(profile),
    });

    return profile;
  }
}
