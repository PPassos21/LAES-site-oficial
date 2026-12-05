import { Either, left, right } from "@/core/either";
import { ResourceNotFoundError } from "@domain/portal/application/errors/resource-not-found-error";
import { Injectable } from "@nestjs/common";
import { EventsRepository } from "../../repositories/events-repository";
import { EventWithAnexo } from "@domain/portal/enterprise/entities/value-objects/event-with-anexo";

interface GetEventBySlugUseCaseRequest {
  slug: string;
}

type GetEventBySlugUseCaseResponse = Either<
  ResourceNotFoundError,
  { event: EventWithAnexo }
>;

@Injectable()
export class GetEventBySlugUseCase {
  constructor(private eventsRepository: EventsRepository) {}

  async execute({
    slug,
  }: GetEventBySlugUseCaseRequest): Promise<GetEventBySlugUseCaseResponse> {
    const event = await this.eventsRepository.findBySlugWithAnexos(slug);

    if (!event) {
      return left(new ResourceNotFoundError());
    }

    return right({
      event,
    });
  }
}
