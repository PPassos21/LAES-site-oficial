import { BadRequestException, Controller, Get, Param } from "@nestjs/common";
import { Public } from "@infra/auth/public";
import { GetEventBySlugUseCase } from "@domain/portal/application/use-cases/events/get-event-by-slug";
import { EventWithAnexoPresenter } from "@infra/http/presenters/event-with-anexo-presenter";

@Controller("/events")
@Public()
export class GetEventBySlugController {
  constructor(private getEventBySlugUseCase: GetEventBySlugUseCase) {}

  @Get("/slug/:slug")
  async handle(@Param("slug") slug: string) {
    const result = await this.getEventBySlugUseCase.execute({
      slug,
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
