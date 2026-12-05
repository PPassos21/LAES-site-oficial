import {
  BadRequestException,
  Controller,
  Delete,
  HttpCode,
  Param,
} from "@nestjs/common";
import { DeleteEventUseCase } from "@domain/portal/application/use-cases/events/delete-event";

@Controller("/events")
export class DeleteEventController {
  constructor(private deleteEventUseCase: DeleteEventUseCase) {}

  @Delete("/:id")
  @HttpCode(204)
  async handle(@Param("id") eventId: string) {
    const result = await this.deleteEventUseCase.execute({
      eventId,
    });

    if (result.isLeft()) {
      throw new BadRequestException();
    }
  }
}
