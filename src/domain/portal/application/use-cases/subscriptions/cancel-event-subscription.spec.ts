import { InMemoryEventSubscriptionsRepository } from "test/repositories/in-memory-event-subscriptions-repository";
import { ResourceNotFoundError } from "@domain/portal/application/errors/resource-not-found-error";
import { makeSubscription } from "test/factory/make-event-subscription";
import { CancelEventSubscriptionUseCase } from "./cancel-event-subscription";

let inMemoryEventSubscriptionsRepository: InMemoryEventSubscriptionsRepository;
let sut: CancelEventSubscriptionUseCase;

describe("Cancel Event Subscription", () => {
  beforeEach(() => {
    inMemoryEventSubscriptionsRepository =
      new InMemoryEventSubscriptionsRepository();
    sut = new CancelEventSubscriptionUseCase(
      inMemoryEventSubscriptionsRepository,
    );
  });

  it("should be able to cancel an event subscription", async () => {
    const subscription = makeSubscription();
    await inMemoryEventSubscriptionsRepository.create(subscription);
    const response = await sut.execute({
      subscriptionId: subscription.id.toString(),
    });

    expect(response.isRight()).toBeTruthy();
    expect(inMemoryEventSubscriptionsRepository.items).toHaveLength(0);
  });

  it("should not be able to cancel a non existing event subscription", async () => {
    const response = await sut.execute({ subscriptionId: "non-existing-id" });

    expect(response.isLeft()).toBeTruthy();
    expect(response.value).toBeInstanceOf(ResourceNotFoundError);
  });
});
