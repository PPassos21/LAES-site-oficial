import { AttachmentsRepository } from "@domain/portal/application/repositories/attachments-repository";
import { Attachment } from "@domain/portal/enterprise/entities/attachment";

export class InMemoryAttachmentsRepository implements AttachmentsRepository {
  public items: Attachment[] = [];

  async create(attachment: Attachment): Promise<void> {
    this.items.push(attachment);
  }
}
