import { Either, left, right } from "@/core/either";
import { ResourceNotFoundError } from "@domain/portal/application/errors/resource-not-found-error";
import { Injectable } from "@nestjs/common";
import { EventSubscriptionsRepository } from "../../repositories/event-subscriptions-repository";

interface CancelEventSubscriptionUseCaseRequest {
  subscriptionId: string;
}

type CancelEventSubscriptionUseCaseResponse = Either<
  ResourceNotFoundError,
  null
>;

@Injectable()
export class CancelEventSubscriptionUseCase {
  constructor(
    private eventSubscriptionsRepository: EventSubscriptionsRepository,
  ) {}

  async execute({
    subscriptionId,
  }: CancelEventSubscriptionUseCaseRequest): Promise<CancelEventSubscriptionUseCaseResponse> {
    const subscription =
      await this.eventSubscriptionsRepository.findById(subscriptionId);

    if (!subscription) {
      return left(new ResourceNotFoundError());
    }

    await this.eventSubscriptionsRepository.deleteById(subscriptionId);

    return right(null);
  }
}
