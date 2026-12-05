import { Attachment } from "@domain/portal/enterprise/entities/attachment";

export abstract class AttachmentsRepository {
  abstract create(attachment: Attachment): Promise<void>;
}
