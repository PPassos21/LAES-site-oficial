import { GetEventByIdUseCase } from "@domain/portal/application/use-cases/events/get-event-by-id";
import { EventWithAnexoPresenter } from "@infra/http/presenters/event-with-anexo-presenter";
import { BadRequestException, Controller, Get, Param } from "@nestjs/common";


@Controller("/events")
export class GetEventByIdController {
  constructor(private getEventByIdUseCase: GetEventByIdUseCase) {}

  @Get("/:id")
  async handle(@Param("id") eventId: string) {
    const result = await this.getEventByIdUseCase.execute({
      eventId,
    });

    if (result.isLeft()) {
      throw new BadRequestException();
    }

    const event = result.value.event;

    return {
      event: EventWithAnexoPresenter.toHttp(event),
    };
  }
}
