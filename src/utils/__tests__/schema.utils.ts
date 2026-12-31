import { z as z3 } from 'zod/v3';
import { z as z4 } from 'zod/v4';
import * as z4Mini from 'zod/v4-mini';
import { isZodObject, zodObjectToJsonSchema } from '../schema.utils';

it('should check if is zod object', () => {
  expect(isZodObject(undefined)).toBeFalsy();
  expect(isZodObject({})).toBeFalsy();
  expect(isZodObject({ properties: { foo: { type: 'string' } }, type: 'object' })).toBeFalsy();
  expect(isZodObject(z3.object({ foo: z3.string() }))).toBeTruthy();
  expect(isZodObject(z4.object({ foo: z4.string() }))).toBeTruthy();
  expect(isZodObject(z4Mini.object({ foo: z4Mini.string() }))).toBeTruthy();
  expect(isZodObject({ parse: {}, shape: {} })).toBeTruthy();
});

it.each([
  [
    'Zod 3',
    z3.object({
      any: z3.object({ id: z3.string() }).passthrough(),
      list: z3.array(z3.object({ kind: z3.enum(['a', 'b']) })),
      name: z3.string().describe('The name'),
      optional: z3.number().optional(),
      size: z3.string().transform(value => value.length),
      withDefault: z3.string().default('foo'),
    }),
  ],
  [
    'Zod 4',
    z4.object({
      any: z4.object({ id: z4.string() }).loose(),
      list: z4.array(z4.object({ kind: z4.enum(['a', 'b']) })),
      name: z4.string().describe('The name'),
      optional: z4.number().optional(),
      size: z4.string().transform(value => value.length),
      withDefault: z4.string().default('foo'),
    }),
  ],
])('should convert a %s object to the same JSON schema', (_, schema) => {
  expect(zodObjectToJsonSchema(schema)).toEqual({
    $schema: 'http://json-schema.org/draft-07/schema#',
    additionalProperties: false,
    properties: {
      any: {
        // `true` with Zod 3, `{}` with Zod 4: both accept anything.
        additionalProperties: expect.anything(),
        properties: { id: { type: 'string' } },
        required: ['id'],
        type: 'object',
      },
      list: {
        items: {
          additionalProperties: false,
          properties: { kind: { enum: ['a', 'b'], type: 'string' } },
          required: ['kind'],
          type: 'object',
        },
        type: 'array',
      },
      name: { description: 'The name', type: 'string' },
      optional: { type: 'number' },
      size: { type: 'string' },
      withDefault: { default: 'foo', type: 'string' },
    },
    required: ['any', 'list', 'name', 'size'],
    type: 'object',
  });
});

it('should convert a Zod Mini object', () => {
  expect(zodObjectToJsonSchema(z4Mini.object({ foo: z4Mini.string() }))).toEqual({
    $schema: 'http://json-schema.org/draft-07/schema#',
    additionalProperties: false,
    properties: { foo: { type: 'string' } },
    required: ['foo'],
    type: 'object',
  });
});
