import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
// NOTE: wrapper packages were placeholders and may not be installed in
// local dev. Keep this module lightweight so the app can run while the
// Ory stack is used via HTTP in runtime.
import { OryAuthGuard } from './ory-auth.guard';
import { OryPermissionGuard } from './ory-permission.guard';
import { Reflector } from '@nestjs/core';
import { KratosDemoController } from './kratos-demo.controller';

@Module({
  imports: [ConfigModule],
  providers: [OryAuthGuard, OryPermissionGuard, Reflector],
  controllers: [KratosDemoController],
  exports: [OryAuthGuard, OryPermissionGuard],
})
export class OryModule {}
