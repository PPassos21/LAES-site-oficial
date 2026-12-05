import { UniqueEntityID } from "@core/entities/unique-entity-id";
import { Profile } from "@domain/portal/enterprise/entities/profile";
import { Prisma, Profile as PrismaProfile } from "@prisma/client";

export class PrismaProfileMapper {
  static toDomain(raw: PrismaProfile): Profile {
    return Profile.create(
      {
        authorId: new UniqueEntityID(raw.authorId),
        name: raw.name,
        position: raw.position,
        attachmentId: new UniqueEntityID(raw.attachmentId),
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt,
      },
      new UniqueEntityID(raw.id),
    );
  }

  static toPrisma(profile: Profile): Prisma.ProfileUncheckedCreateInput {
    return {
      id: profile.id.toString(),
      authorId: profile.authorId.toString(),
      name: profile.name,
      position: profile.position,
      attachmentId: profile.attachmentId.toString(),
      createdAt: profile.createdAt,
      updatedAt: profile.updatedAt,
    };
  }
}
