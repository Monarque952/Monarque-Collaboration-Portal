import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { NestExpressApplication } from "@nestjs/platform-express";
import { AppModule } from "./app.module";

async function bootstrap(): Promise<void> {
  const webOrigin = process.env.WEB_ORIGIN?.split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  if (
    process.env.NODE_ENV === "production" &&
    (!webOrigin || webOrigin.length === 0)
  ) {
    throw new Error("WEB_ORIGIN must be configured in production");
  }
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.set("trust proxy", 1);
  app.enableCors({
    origin: webOrigin ?? true,
    credentials: Boolean(webOrigin?.length),
  });
  app.use(
    (
      request: { res: { setHeader: (name: string, value: string) => void } },
      _response: unknown,
      next: () => void,
    ) => {
      request.res.setHeader("X-Content-Type-Options", "nosniff");
      request.res.setHeader("X-Frame-Options", "DENY");
      request.res.setHeader("Referrer-Policy", "no-referrer");
      next();
    },
  );
  app.enableShutdownHooks();
  app.setGlobalPrefix("api");
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );
  await app.listen(Number(process.env.PORT ?? 3001));
}

void bootstrap();
