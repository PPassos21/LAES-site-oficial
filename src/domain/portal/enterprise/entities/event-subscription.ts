import { Entity } from "@/core/entities/entity";
import { UniqueEntityID } from "@/core/entities/unique-entity-id";
import { Optional } from "@/core/types/optional";

export interface EventSubscriptionProps {
  eventId: UniqueEntityID;
  name: string;
  email: string;
  phone: string;
  createdAt: Date;
}

export class EventSubscription extends Entity<EventSubscriptionProps> {
  get eventId() {
    return this.props.eventId;
  }

  get name() {
    return this.props.name;
  }

  get email() {
    return this.props.email;
  }

  get phone() {
    return this.props.phone;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  static create(
    props: Optional<EventSubscriptionProps, "createdAt">,
    id?: UniqueEntityID,
  ) {
    const eventSubscription = new EventSubscription(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );

    return eventSubscription;
  }
}
