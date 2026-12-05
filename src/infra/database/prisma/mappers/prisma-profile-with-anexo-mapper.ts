import { Profile as PrismaProfile, Attachment as PrismaAttachment } from "@prisma/client";
import { ProfileWithAnexo } from "@domain/portal/enterprise/entities/value-objects/profile-with-anexo";
import { UniqueEntityID } from "@/core/entities/unique-entity-id";

type PrismaProfileWithAnexo = PrismaProfile & {
  attachment: PrismaAttachment;
};

export class PrismaProfileWithAnexoMapper {
  static toDomain(raw: PrismaProfileWithAnexo): ProfileWithAnexo {
    return ProfileWithAnexo.create({
      profileId: new UniqueEntityID(raw.id),
      authorId: new UniqueEntityID(raw.authorId),
      name: raw.name,
      position: raw.position,
      attachment: {
        id: new UniqueEntityID(raw.attachment.id),
        title: raw.attachment.title,
        url: raw.attachment.url,
      },
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    });
  }
}