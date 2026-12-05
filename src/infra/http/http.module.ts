import { CryptographyModule } from "@infra/cryptography/cryptography.module";
import { DatabaseModule } from "@infra/database/database.module";
import { Module } from "@nestjs/common";
import { RegisterMemberUseCase } from "@domain/portal/application/use-cases/accounts/register-member";
import { AuthenticateController } from "./controllers/accounts/authenticate.controller";
import { DeleteEventController } from "./controllers/events/delete-event.controller";
import { DeleteEventUseCase } from "@domain/portal/application/use-cases/events/delete-event";
import { SubscribeToEventUseCase } from "@domain/portal/application/use-cases/subscriptions/subscribe-to-event";
import { CancelEventSubscriptionController } from "./controllers/subscriptions/cancel-event-subscription.controller";
import { UploadAttachmentController } from "./controllers/attachments/upload-attachment.controller";
import { UploadAndCreateAttachmentUseCase } from "@domain/portal/application/use-cases/attachments/upload-and-create-attachment";
import { StorageModule } from "@infra/storage/storage.module";
import { CreateAccountController } from "./controllers/accounts/create-account.controller";
import { CreateEventController } from "./controllers/events/create-event.controller";
import { EditEventController } from "./controllers/events/edit-event.controller";
import { FetchRecentEventsController } from "./controllers/events/fetch-recent-events.controller";
import { FetchPastEventsController } from "./controllers/events/fetch-past-events.controller";
import { FetchUpcomingEventsController } from "./controllers/events/fetch-upcoming-events.controller";
import { GetEventBySlugController } from "./controllers/events/get-event-by-slug.controller";
import { GetEventByIdController } from "./controllers/events/get-event-by-id.controller";
import { SubscribeToEventController } from "./controllers/subscriptions/subscribe-to-event.controller";
import { CreateProfileController } from "./controllers/profiles/create-profile.controller";
import { EditProfileController } from "./controllers/profiles/edit-profile.controller";
import { DeleteProfileController } from "./controllers/profiles/delete-profile.controller";
import { FetchProfilesController } from "./controllers/profiles/fetch-profiles.controller";
import { FetchEventSubscriptionsController } from "./controllers/subscriptions/fetch-event-subscriptions.controller";
import { AuthenticateMemberUseCase } from "@domain/portal/application/use-cases/accounts/authenticate-member";
import { CreateProfileUseCase } from "@domain/portal/application/use-cases/profiles/create-profile";
import { EditProfileUseCase } from "@domain/portal/application/use-cases/profiles/edit-profile";
import { DeleteProfileUseCase } from "@domain/portal/application/use-cases/profiles/delete-profile";
import { FetchProfilesUseCase } from "@domain/portal/application/use-cases/profiles/fetch-profiles";
import { CreateEventUseCase } from "@domain/portal/application/use-cases/events/create-event";
import { EditEventUseCase } from "@domain/portal/application/use-cases/events/edit-event";
import { FetchRecentEventsUseCase } from "@domain/portal/application/use-cases/events/fetch-recent-events";
import { FetchPastEventsUseCase } from "@domain/portal/application/use-cases/events/fetch-past-events";
import { FetchUpcomingEventsUseCase } from "@domain/portal/application/use-cases/events/fetch-upcoming-events";
import { GetEventBySlugUseCase } from "@domain/portal/application/use-cases/events/get-event-by-slug";
import { GetEventByIdUseCase } from "@domain/portal/application/use-cases/events/get-event-by-id";
import { CancelEventSubscriptionUseCase } from "@domain/portal/application/use-cases/subscriptions/cancel-event-subscription";
import { FetchEventSubscriptionsUseCase } from "@domain/portal/application/use-cases/subscriptions/fetch-event-subscriptions";

@Module({
  imports: [DatabaseModule, CryptographyModule, StorageModule],
  controllers: [
    /* Login and authenticate */
    CreateAccountController,
    AuthenticateController,
    /* Profile */
    CreateProfileController,
    EditProfileController,
    DeleteProfileController,
    FetchProfilesController,
    /* Events */
    CreateEventController,
    DeleteEventController,
    EditEventController,
    FetchRecentEventsController,
    FetchPastEventsController,
    FetchUpcomingEventsController,
    GetEventBySlugController,
    GetEventByIdController,
    /* Subscriptions */
    SubscribeToEventController,
    CancelEventSubscriptionController,
    FetchEventSubscriptionsController,
    /* Upload and create attachment */
    UploadAttachmentController,
  ],
  providers: [
    /* Login and authenticate */
    RegisterMemberUseCase,
    AuthenticateMemberUseCase,
    /* Profile */
    CreateProfileUseCase,
    EditProfileUseCase,
    DeleteProfileUseCase,
    FetchProfilesUseCase,
    /* Events */
    CreateEventUseCase,
    DeleteEventUseCase,
    EditEventUseCase,
    FetchRecentEventsUseCase,
    FetchPastEventsUseCase,
    FetchUpcomingEventsUseCase,
    GetEventBySlugUseCase,
    GetEventByIdUseCase,
    /* Subscriptions */
    SubscribeToEventUseCase,
    CancelEventSubscriptionUseCase,
    FetchEventSubscriptionsUseCase,
    /* Upload and create attachment */
    UploadAndCreateAttachmentUseCase,
  ],
})
export class HttpModule {}
