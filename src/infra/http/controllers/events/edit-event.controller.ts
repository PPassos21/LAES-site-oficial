import { EditEventUseCase } from "@domain/portal/application/use-cases/events/edit-event";
import { ZodValidationPipe } from "@infra/http/pipes/zod-validation-pipe";
import { BadRequestException, Body, Controller, HttpCode, Param, Put } from "@nestjs/common";
import z from "zod";


const editEventBodySchema = z.object({
  title: z.string().min(3).max(50).optional(),
  description: z.string().max(200).optional(),
  category: z.string().max(50).optional(),
  location: z.string().max(50).optional(),
  startAt: z.string().optional(),
  speakerName: z.string().optional().nullable(),
  vacancies: z.number().optional().nullable(),
  attachments: z.array(z.uuid()),
  mainAttachmentId: z.uuid().optional().nullable(),
});

type EditEventBodySchema = z.infer<typeof editEventBodySchema>;

@Controller("/events")
export class EditEventController {
  constructor(private editEventUseCase: EditEventUseCase) {}

  @Put("/:id")
  @HttpCode(204)
  async handle(
    @Body(new ZodValidationPipe(editEventBodySchema)) body: EditEventBodySchema,
    @Param("id") eventId: string,
  ) {
    const {
      title,
      description,
      category,
      location,
      startAt,
      speakerName,
      vacancies,
      attachments,
      mainAttachmentId,
    } = body;

    const result = await this.editEventUseCase.execute({
      eventId,
      title,
      description,
      category,
      location,
      startAt,
      speakerName,
      vacancies,
      attachmentsIds: attachments,
      mainAttachmentId,
    });

    if (result.isLeft()) {
      throw new BadRequestException(result.value.message);
    }
  }
}