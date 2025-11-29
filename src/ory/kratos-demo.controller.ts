import { Body, Controller, Post } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface CreateIdentityDto {
  email: string;
  password: string;
}

@Controller('ory-demo')
export class KratosDemoController {
  constructor(private readonly config: ConfigService) {}

  @Post('create-identity')
  async createIdentity(@Body() body: CreateIdentityDto) {
    const admin =
      this.config.get('ORY_KRATOS_ADMIN_URL') ?? 'http://localhost:4434';

    const res = await fetch(`${admin}/admin/identities`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        schema_id: 'default',
        traits: { email: body.email },
        credentials: {
          password: { config: { password: body.password } },
        },
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      return { ok: false, status: res.status, body: text };
    }

    const json = await res.json();
    return { ok: true, identity: json };
  }
}
