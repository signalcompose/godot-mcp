/**
 * Schema validation tests
 *
 * Validates all tool schemas against Claude API constraints.
 * These go beyond standard JSON Schema 2020-12 to check Anthropic-specific rules.
 *
 * Constraints checked:
 * - All object types must have additionalProperties: false
 * - All object types must have properties (even if empty)
 * - All array types must have items
 * - All properties must have type info (type, anyOf, oneOf, allOf, enum, const)
 * - No unsupported keywords (format, pattern, $ref, etc.)
 * - No anyOf/oneOf/allOf at top level of input_schema
 * - Top level must be type: "object"
 * - minItems only supports 0 and 1
 */

import { describe, it, expect } from 'vitest';
import { zodToJsonSchema } from 'zod-to-json-schema';

// Import all tool groups
import { connectionTools } from '../src/tools/connection.js';
import { projectTools } from '../src/tools/project.js';
import { sceneTools } from '../src/tools/scene.js';
import { scriptTools } from '../src/tools/script.js';
import { nodeTools } from '../src/tools/node.js';
import { runtimeTools } from '../src/tools/runtime.js';
import { selectionTools } from '../src/tools/selection.js';
import { classdbTools } from '../src/tools/classdb.js';
import { undoredoTools } from '../src/tools/undoredo.js';
import { filesystemTools } from '../src/tools/filesystem.js';
import { resourceTools } from '../src/tools/resource.js';
import { animationTools } from '../src/tools/animation.js';
import { audioTools } from '../src/tools/audio.js';
import { themeTools } from '../src/tools/theme.js';
import { taskTools } from '../src/tools/task.js';

// All tools combined (same order as index.ts)
const allTools = {
  ...connectionTools,
  ...projectTools,
  ...sceneTools,
  ...scriptTools,
  ...nodeTools,
  ...runtimeTools,
  ...selectionTools,
  ...classdbTools,
  ...undoredoTools,
  ...filesystemTools,
  ...resourceTools,
  ...animationTools,
  ...audioTools,
  ...themeTools,
  ...taskTools,
};

/**
 * Keywords that the Claude API does not support in JSON Schema.
 */
const UNSUPPORTED_KEYWORDS = [
  'format',
  'pattern',
  'minLength',
  'maxLength',
  'minimum',
  'maximum',
  'exclusiveMinimum',
  'exclusiveMaximum',
  'multipleOf',
  'maxItems',
  'uniqueItems',
  'minProperties',
  'maxProperties',
  'dependencies',
  'dependentRequired',
  'dependentSchemas',
  'if',
  'then',
  'else',
  'not',
  'prefixItems',
  'unevaluatedProperties',
  'unevaluatedItems',
  'contentMediaType',
  'contentEncoding',
  'patternProperties',
  '$ref',
  '$id',
  '$anchor',
  '$dynamicRef',
  '$dynamicAnchor',
  '$comment',
  'deprecated',
  'readOnly',
  'writeOnly',
  'examples',
  'default',
  'nullable',
];

// Reproduce sanitizeSchema from index.ts
function buildConstraintDescription(schema: Record<string, unknown>): string {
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

const UNSUPPORTED_NUMERIC_CONSTRAINTS = [
  'minimum',
  'maximum',
  'exclusiveMinimum',
  'exclusiveMaximum',
  'multipleOf',
];
const UNSUPPORTED_STRING_CONSTRAINTS = ['minLength', 'maxLength'];

function sanitizeSchema(obj: unknown): unknown {
  if (typeof obj !== 'object' || obj === null) return obj;
  if (Array.isArray(obj)) return obj.map(sanitizeSchema);

  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
    result[key] = sanitizeSchema(value);
  }

  const constraintDesc = buildConstraintDescription(result);
  for (const key of UNSUPPORTED_NUMERIC_CONSTRAINTS) delete result[key];
  for (const key of UNSUPPORTED_STRING_CONSTRAINTS) delete result[key];
  if ('minItems' in result && typeof result.minItems === 'number' && result.minItems > 1)
    delete result.minItems;
  if (constraintDesc && typeof result.description === 'string')
    result.description = result.description + constraintDesc;

  // Fix: array-style type (e.g., type: ["string", "number"]) from z.union()
  if (Array.isArray(result.type)) {
    const types = result.type as string[];
    result.anyOf = types.map((t) => ({ type: t }));
    delete result.type;
  }

  if (result.type === 'object') {
    result.additionalProperties = false;
    if (!('properties' in result)) result.properties = {};
  }
  if (result.type === 'array' && !('items' in result)) {
    result.items = { type: 'string' };
  }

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

/**
 * Get the sanitized schema for a tool, matching what index.ts sends to MCP.
 */
function getToolSchema(name: string, tool: { parameters: { _def: unknown } }) {
  const jsonSchema = zodToJsonSchema(tool.parameters, { $refStrategy: 'none' });
  const schemaWithoutDraft = Object.fromEntries(
    Object.entries(jsonSchema).filter(([key]) => key !== '$schema')
  );
  return sanitizeSchema(schemaWithoutDraft) as Record<string, unknown>;
}

/**
 * Recursively validate a schema against Claude API constraints.
 * Returns an array of error messages.
 */
function validateClaudeSchema(
  schema: unknown,
  path: string = '',
  isTopLevel: boolean = true
): string[] {
  const errors: string[] = [];

  if (typeof schema !== 'object' || schema === null) return errors;
  if (Array.isArray(schema)) {
    schema.forEach((item, i) => {
      errors.push(...validateClaudeSchema(item, `${path}[${i}]`, false));
    });
    return errors;
  }

  const obj = schema as Record<string, unknown>;

  // type must be a string, not an array (array-style types should be converted to anyOf)
  if (Array.isArray(obj.type)) {
    errors.push(
      `${path || '(root)'}: type must be a string, not an array. Got: ${JSON.stringify(obj.type)}. Use anyOf instead.`
    );
  }

  // Top-level must be type: "object"
  if (isTopLevel && obj.type !== 'object') {
    errors.push(`${path || '(root)'}: top level must be type: "object", got: ${obj.type}`);
  }

  // No anyOf/oneOf/allOf at top level
  if (isTopLevel) {
    for (const key of ['anyOf', 'oneOf', 'allOf']) {
      if (key in obj) {
        errors.push(`${path || '(root)'}: ${key} not allowed at top level of input_schema`);
      }
    }
  }

  // Object type checks
  if (obj.type === 'object') {
    if (obj.additionalProperties !== false) {
      errors.push(
        `${path || '(root)'}: object must have additionalProperties: false, got: ${JSON.stringify(obj.additionalProperties)}`
      );
    }
    if (!('properties' in obj)) {
      errors.push(`${path || '(root)'}: object must have properties`);
    }
  }

  // Array type checks
  if (obj.type === 'array') {
    if (!('items' in obj)) {
      errors.push(`${path || '(root)'}: array must have items`);
    }
  }

  // Check for unsupported keywords
  for (const key of Object.keys(obj)) {
    if (UNSUPPORTED_KEYWORDS.includes(key)) {
      errors.push(`${path}.${key}: unsupported keyword "${key}"`);
    }
  }

  // Check minItems
  if ('minItems' in obj && typeof obj.minItems === 'number' && obj.minItems > 1) {
    errors.push(`${path}.minItems: minItems > 1 not supported (got ${obj.minItems})`);
  }

  // Recurse into properties
  if (obj.properties && typeof obj.properties === 'object' && !Array.isArray(obj.properties)) {
    for (const [propKey, propValue] of Object.entries(obj.properties as Record<string, unknown>)) {
      if (typeof propValue === 'object' && propValue !== null) {
        const prop = propValue as Record<string, unknown>;

        // Each property should have type info
        const hasTypeInfo =
          'type' in prop ||
          'anyOf' in prop ||
          'oneOf' in prop ||
          'allOf' in prop ||
          'enum' in prop ||
          'const' in prop;
        if (!hasTypeInfo) {
          errors.push(
            `${path}.properties.${propKey}: property has no type info (no type/anyOf/oneOf/allOf/enum/const)`
          );
        }

        errors.push(...validateClaudeSchema(propValue, `${path}.properties.${propKey}`, false));
      }
    }
  }

  // Recurse into items
  if (obj.items && typeof obj.items === 'object') {
    errors.push(...validateClaudeSchema(obj.items, `${path}.items`, false));
  }

  // Recurse into anyOf/oneOf/allOf
  for (const compositionKey of ['anyOf', 'oneOf', 'allOf']) {
    if (Array.isArray(obj[compositionKey])) {
      (obj[compositionKey] as unknown[]).forEach((item, i) => {
        errors.push(...validateClaudeSchema(item, `${path}.${compositionKey}[${i}]`, false));
      });
    }
  }

  return errors;
}

describe('Claude API Schema Validation', () => {
  const toolEntries = Object.entries(allTools);

  it(`should have ${toolEntries.length} tools`, () => {
    expect(toolEntries.length).toBe(126);
  });

  describe('individual tool schema validation', () => {
    for (const [name, tool] of toolEntries) {
      it(`${name}: schema should pass Claude API constraints`, () => {
        const schema = getToolSchema(name, tool as { parameters: { _def: unknown } });
        const errors = validateClaudeSchema(schema);
        if (errors.length > 0) {
          // Fail with detailed error info
          expect(errors).toEqual([]);
        }
      });
    }
  });

  describe('aggregate checks', () => {
    it('no tool should have anyOf/oneOf/allOf at top level', () => {
      for (const [name, tool] of toolEntries) {
        const schema = getToolSchema(name, tool as { parameters: { _def: unknown } });
        for (const key of ['anyOf', 'oneOf', 'allOf']) {
          expect(schema).not.toHaveProperty(key, `Tool "${name}" has ${key} at top level`);
        }
      }
    });

    it('all tools should have type: "object" at top level', () => {
      for (const [name, tool] of toolEntries) {
        const schema = getToolSchema(name, tool as { parameters: { _def: unknown } });
        expect(schema.type).toBe('object');
      }
    });

    it('all tools should have additionalProperties: false at top level', () => {
      for (const [name, tool] of toolEntries) {
        const schema = getToolSchema(name, tool as { parameters: { _def: unknown } });
        expect(schema.additionalProperties).toBe(false);
      }
    });

    it('no tool schema should contain unsupported keywords (checked recursively)', () => {
      // This is covered by the per-tool validateClaudeSchema checks above.
      // validateClaudeSchema recursively walks the schema and checks at each level,
      // correctly distinguishing property names (like "pattern") from schema keywords.
      const violations: string[] = [];
      for (const [name, tool] of toolEntries) {
        const schema = getToolSchema(name, tool as { parameters: { _def: unknown } });
        const errors = validateClaudeSchema(schema).filter((e) =>
          e.includes('unsupported keyword')
        );
        for (const error of errors) {
          violations.push(`${name}: ${error}`);
        }
      }
      if (violations.length > 0) {
        expect(violations).toEqual([]);
      }
    });
  });
});
