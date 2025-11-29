import { SetMetadata } from '@nestjs/common';

export const ORY_PERMISSION_KEY = 'oryPermission';

export interface OryPermissionMeta {
  relation: string;
  object: string;
}

export const OryPermission = (relation: string, object: string) =>
  SetMetadata(ORY_PERMISSION_KEY, { relation, object } as OryPermissionMeta);
