import { BadRequestException, Controller, Get, Query } from "@nestjs/common";
import { z } from "zod";
import { Public } from "@infra/auth/public";
import { FetchUpcomingEventsUseCase } from "@domain/portal/application/use-cases/events/fetch-upcoming-events";
import { ZodValidationPipe } from "@infra/http/pipes/zod-validation-pipe";
import { EventWithAnexoPresenter } from "@infra/http/presenters/event-with-anexo-presenter";

const pageQueryParamsSchema = z
  .string()
  .optional()
  .default("1")
  .transform(Number)
  .pipe(z.number().min(1));

type PageQueryParamsSchema = z.infer<typeof pageQueryParamsSchema>;

@Controller("/events")
@Public()
export class FetchUpcomingEventsController {
  constructor(private fetchUpcomingEventsUseCase: FetchUpcomingEventsUseCase) {}

  @Get("/upcoming")
  async handle(
    @Query("page", new ZodValidationPipe(pageQueryParamsSchema))
    page: PageQueryParamsSchema,
  ) {
    const result = await this.fetchUpcomingEventsUseCase.execute({
      page,
    });

    if (result.isLeft()) {
      throw new BadRequestException();
    }

    const events = result.value.events;

    return {
      events: events.map(EventWithAnexoPresenter.toHttp),
    };
  }
}
