import { CancelEventSubscriptionUseCase } from "@domain/portal/application/use-cases/subscriptions/cancel-event-subscription";
import {
  BadRequestException,
  Controller,
  Delete,
  HttpCode,
  Param,
} from "@nestjs/common";

@Controller("/subscriptions")
export class CancelEventSubscriptionController {
  constructor(
    private cancelEventSubscriptionUseCase: CancelEventSubscriptionUseCase,
  ) {}

  @Delete("/:subscriptionId")
  @HttpCode(204)
  async handle(@Param("subscriptionId") subscriptionId: string) {
    const result = await this.cancelEventSubscriptionUseCase.execute({
      subscriptionId,
    });

    if (result.isLeft()) {
      throw new BadRequestException();
    }
  }
}
