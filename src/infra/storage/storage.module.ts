
import { EnvService } from "@infra/env/env.service";
import { Module } from "@nestjs/common";
import { R2Storage } from "./r2-storage";
import { Uploader } from "@domain/portal/application/storage/uploader";

@Module({
  providers: [
    EnvService,
    {
      provide: Uploader,
      useClass: R2Storage,
    },
  ],
  exports: [Uploader],
})
export class StorageModule {}