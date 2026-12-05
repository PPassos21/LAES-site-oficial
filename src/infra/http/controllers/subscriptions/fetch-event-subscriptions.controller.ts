import {
  BadRequestException,
  Controller,
  Get,
  Param,
  Query,
} from "@nestjs/common";
import z from "zod";
import { ZodValidationPipe } from "../../pipes/zod-validation-pipe";
import { SubscriptionPresenter } from "../../presenters/subscription-presenter";
import { FetchEventSubscriptionsUseCase } from "@domain/portal/application/use-cases/subscriptions/fetch-event-subscriptions";

const pageQueryParamsSchema = z
  .string()
  .optional()
  .default("1")
  .transform(Number)
  .pipe(z.number().min(1));

type PageQueryParamsSchema = z.infer<typeof pageQueryParamsSchema>;

@Controller("/events")
export class FetchEventSubscriptionsController {
  constructor(
    private fetchEventSubscriptionsUseCase: FetchEventSubscriptionsUseCase,
  ) {}

  @Get("/:eventId/subscriptions")
  async handle(
    @Query("page", new ZodValidationPipe(pageQueryParamsSchema))
    page: PageQueryParamsSchema,
    @Param("eventId") eventId: string,
  ) {
    const result = await this.fetchEventSubscriptionsUseCase.execute({
      page,
      eventId,
    });

    if (result.isLeft()) {
      throw new BadRequestException();
    }

    const subscriptions = result.value.subscriptions;

    return {
      subscriptions: subscriptions.map(SubscriptionPresenter.toHttp),
    };
  }
}
