import {
  BadRequestException,
  Body,
  Controller,
  Param,
  Post,
} from "@nestjs/common";
import z from "zod";
import { SubscribeToEventUseCase } from "@domain/portal/application/use-cases/subscriptions/subscribe-to-event";
import { ZodValidationPipe } from "@infra/http/pipes/zod-validation-pipe";
import { Public } from "@infra/auth/public";

const subscribeToEventBodySchema = z.object({
  name: z.string().min(2).max(40),
  email: z.email(),
  phone: z.string().min(9).max(15),
});

type SubscribeToEventBodySchema = z.infer<typeof subscribeToEventBodySchema>;

@Controller("/events")
@Public()
export class SubscribeToEventController {
  constructor(private subscribeToEventUseCase: SubscribeToEventUseCase) {}

  @Post("/:eventId/registrations")
  async handle(
    @Body(new ZodValidationPipe(subscribeToEventBodySchema))
    body: SubscribeToEventBodySchema,
    @Param("eventId") eventId: string,
  ) {
    const { name, email, phone } = body;

    const result = await this.subscribeToEventUseCase.execute({
      name,
      email,
      phone,
      eventId,
    });

    if (result.isLeft()) {
      throw new BadRequestException();
    }
  }
}
