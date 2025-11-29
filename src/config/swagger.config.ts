import { DocumentBuilder } from '@nestjs/swagger';

export const swaggerConfig = new DocumentBuilder()
  .setTitle('GoalTracker API')
  .setDescription('The GoalTracker API documentation')
  .setVersion('1.0')
  .addBearerAuth()
  .build();
