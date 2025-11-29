import { applyDecorators, Type } from '@nestjs/common';
import { ApiOkResponse, getSchemaPath } from '@nestjs/swagger';

interface PaginatedResponseOptions {
  model: Type<unknown>;
  description?: string;
}

export const ApiPaginatedResponse = (
  options: PaginatedResponseOptions,
): MethodDecorator & ClassDecorator => {
  return applyDecorators(
    ApiOkResponse({
      description: options.description || 'Successfully retrieved list',
      schema: {
        allOf: [
          {
            properties: {
              data: {
                type: 'array',
                items: { $ref: getSchemaPath(options.model) },
              },
              meta: {
                type: 'object',
                properties: {
                  page: { type: 'number' },
                  limit: { type: 'number' },
                  totalItems: { type: 'number' },
                  totalPages: { type: 'number' },
                  hasPreviousPage: { type: 'boolean' },
                  hasNextPage: { type: 'boolean' },
                },
              },
            },
          },
        ],
      },
    }),
  );
};
