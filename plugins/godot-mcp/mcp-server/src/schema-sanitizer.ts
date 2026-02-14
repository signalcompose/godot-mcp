/**
 * JSON Schema sanitizer for Claude API compatibility.
 *
 * Transforms zod-to-json-schema output to comply with Claude API's
 * JSON Schema draft 2020-12 validation requirements.
 */

/**
 * Unsupported JSON Schema keywords that the Claude API rejects.
 * These are stripped from schemas and their constraint info is moved
 * to the description field, similar to the Anthropic SDK's transform_schema().
 */
export const UNSUPPORTED_NUMERIC_CONSTRAINTS = [
  'minimum',
  'maximum',
  'exclusiveMinimum',
  'exclusiveMaximum',
  'multipleOf',
] as const;

export const UNSUPPORTED_STRING_CONSTRAINTS = ['minLength', 'maxLength'] as const;

/**
 * Build a human-readable constraint description from unsupported keywords.
 */
export function buildConstraintDescription(schema: Record<string, unknown>): string {
  const parts: string[] = [];

  if ('minimum' in schema) parts.push(`>= ${schema.minimum}`);
  if ('maximum' in schema) parts.push(`<= ${schema.maximum}`);
  if ('exclusiveMinimum' in schema) parts.push(`> ${schema.exclusiveMinimum}`);
  if ('exclusiveMaximum' in schema) parts.push(`< ${schema.exclusiveMaximum}`);
  if ('multipleOf' in schema) parts.push(`multiple of ${schema.multipleOf}`);
  if ('minLength' in schema) parts.push(`min length: ${schema.minLength}`);
  if ('maxLength' in schema) parts.push(`max length: ${schema.maxLength}`);
  if ('minItems' in schema && (schema.minItems as number) > 1)
    parts.push(`min items: ${schema.minItems}`);

  return parts.length > 0 ? ` (${parts.join(', ')})` : '';
}

/**
 * Recursively sanitize a JSON Schema to ensure compatibility with
 * Claude API's JSON Schema draft 2020-12 validation.
 *
 * Fixes issues from zod-to-json-schema output:
 * - z.unknown()/z.any() produces empty schema {} with no type
 * - z.record(z.unknown()) produces additionalProperties: {}
 * - z.number().min()/max()/positive() produce unsupported numeric constraints
 * - Object schemas may lack required additionalProperties: false
 */
export function sanitizeSchema(obj: unknown): unknown {
  if (typeof obj !== 'object' || obj === null) return obj;
  if (Array.isArray(obj)) return obj.map(sanitizeSchema);

  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
    result[key] = sanitizeSchema(value);
  }

  // Strip unsupported numeric constraints, append info to description
  const constraintDesc = buildConstraintDescription(result);
  for (const key of UNSUPPORTED_NUMERIC_CONSTRAINTS) {
    delete result[key];
  }

  // Strip unsupported string constraints
  for (const key of UNSUPPORTED_STRING_CONSTRAINTS) {
    delete result[key];
  }

  // Strip minItems > 1 (only 0 and 1 are supported)
  if ('minItems' in result && typeof result.minItems === 'number' && result.minItems > 1) {
    delete result.minItems;
  }

  // Append constraint info to description if any were stripped
  if (constraintDesc) {
    if (typeof result.description === 'string') {
      result.description = result.description + constraintDesc;
    } else {
      result.description = `Constraints:${constraintDesc}`;
    }
  }

  // Fix: array-style type (e.g., type: ["string", "number"]) from z.union()
  // Convert to anyOf format which Claude API supports.
  if (Array.isArray(result.type)) {
    const types = result.type as string[];
    result.anyOf = types.map((t) => ({ type: t }));
    delete result.type;
  }

  // Fix: additionalProperties must be false for all object-type schemas.
  // Also ensure 'properties' exists (Claude API requires it for object types).
  if (result.type === 'object') {
    result.additionalProperties = false;
    if (!('properties' in result)) {
      result.properties = {};
    }
  }

  // Fix: array schemas must have 'items' (Claude API requires it).
  if (result.type === 'array' && !('items' in result)) {
    console.error(
      '[Godot MCP] Warning: array schema missing items definition, defaulting to string.'
    );
    result.items = { type: 'string' };
  }

  // Fix: property schemas with no type info (from z.unknown()/z.any())
  // These appear as {description: "..."} with no type/$ref/anyOf/oneOf/allOf
  // Guard: only run on actual object schemas (type === 'object'), not on
  // intermediate maps that happen to have a field called "properties".
  if (result.type === 'object' && result.properties && typeof result.properties === 'object') {
    const props = result.properties as Record<string, unknown>;
    for (const [propKey, propValue] of Object.entries(props)) {
      if (typeof propValue === 'object' && propValue !== null) {
        const prop = propValue as Record<string, unknown>;
        const hasTypeInfo =
          'type' in prop ||
          '$ref' in prop ||
          'anyOf' in prop ||
          'oneOf' in prop ||
          'allOf' in prop ||
          'enum' in prop ||
          'const' in prop;
        if (!hasTypeInfo) {
          // Replace with a permissive union of basic JSON types.
          // Object and array types are omitted because Claude API requires
          // properties/items which can't be inferred for z.unknown().
          props[propKey] = {
            ...prop,
            anyOf: [
              { type: 'string' },
              { type: 'number' },
              { type: 'integer' },
              { type: 'boolean' },
              { type: 'null' },
            ],
          };
        }
      }
    }
  }

  // Fix: anyOf/oneOf items that are objects must have additionalProperties: false
  for (const compositionKey of ['anyOf', 'oneOf', 'allOf']) {
    if (Array.isArray(result[compositionKey])) {
      result[compositionKey] = (result[compositionKey] as Record<string, unknown>[]).map(
        (item: Record<string, unknown>) => {
          if (typeof item === 'object' && item !== null && item.type === 'object') {
            return { ...item, additionalProperties: false };
          }
          return item;
        }
      );
    }
  }

  return result;
}
