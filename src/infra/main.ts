import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { ConfigService } from "@nestjs/config";
import { Env } from "./env/env";
import { EnvService } from "./env/env.service";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import helmet from "helmet";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(helmet());

  const envService: ConfigService<Env, true> = app.get(EnvService);
  const port = envService.get("PORT");

  const corsOrigin = envService.get("CORS_ORIGIN"); 

  app.enableCors({
    origin: corsOrigin || "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-type", "Authorization"],
  });

  const config = new DocumentBuilder()
    .setTitle("LAES API")
    .setDescription(
      "Documentação oficial da API do portal da Liga Acadêmica de Engenharia de Software (LAES-TO).",
    )
    .setVersion("1.0")
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup("api", app, document);

  await app.listen(port);
}
bootstrap();
