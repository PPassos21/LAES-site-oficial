import { ProfileWithAnexo } from "@domain/portal/enterprise/entities/value-objects/profile-with-anexo";

export class ProfileWithAnexoPresenter {
  static toHttp(profileWithAnexo: ProfileWithAnexo) {
    return {
      authorId: profileWithAnexo.authorId.toString(),
      profileId: profileWithAnexo.profileId.toString(),
      name: profileWithAnexo.name,
      position: profileWithAnexo.position,
      attachment: {
        id: profileWithAnexo.attachment.id.toString(),
        title: profileWithAnexo.attachment.title,
        url: profileWithAnexo.attachment.url,
      },
      createdAt: profileWithAnexo.createdAt,
      updatedAt: profileWithAnexo.updatedAt,
    };
  }
}
