import type { ZodTypeAny } from 'zod/v3';
import { type $ZodType, toJSONSchema } from 'zod/v4/core';
import zodToJsonSchema from 'zod-to-json-schema';

/**
 * A Zod 3 or Zod 4 object schema. It is described by its shape rather than with Zod's own types,
 * which are not compatible from one Zod version to another.
 */
export type ZodObjectSchema = {
  parse: (data: unknown) => unknown;
  shape: object;
};

export function isZodObject(schema: unknown): schema is ZodObjectSchema {
  return typeof schema === 'object' && schema !== null && 'parse' in schema && 'shape' in schema;
}

export function zodObjectToJsonSchema(schema: ZodObjectSchema): object {
  // Only Zod 4 schemas have `_zod`. zod-to-json-schema silently converts them to an empty schema.
  if (!('_zod' in schema)) {
    return zodToJsonSchema(schema as unknown as ZodTypeAny);
  }

  // Follow zod-to-json-schema: describe the input of defaults and transforms, and disallow
  // unknown keys unless the schema accepts them.
  return toJSONSchema(schema as unknown as $ZodType, {
    io: 'input',
    override: ({ zodSchema, jsonSchema }) => {
      const { def } = zodSchema._zod;
      if (def.type === 'object' && !def.catchall) {
        jsonSchema.additionalProperties = false;
      }
    },
    target: 'draft-7',
  });
}
