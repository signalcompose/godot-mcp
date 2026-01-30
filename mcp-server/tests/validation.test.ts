/**
 * Validation utility tests
 */

import { describe, it, expect } from 'vitest';
import {
  validateResourcePath,
  validateScriptPath,
  validateScenePath,
  validateNodePath,
  validateContentSize,
  validateIdentifier,
} from '../src/validation.js';

describe('validateResourcePath', () => {
  describe('valid paths', () => {
    it('should accept valid res:// paths', () => {
      expect(() => validateResourcePath('res://scripts/player.gd')).not.toThrow();
      expect(() => validateResourcePath('res://scenes/main.tscn')).not.toThrow();
      expect(() => validateResourcePath('res://addons/plugin/script.gd')).not.toThrow();
    });

    it('should accept root res:// path', () => {
      expect(() => validateResourcePath('res://')).not.toThrow();
    });
  });

  describe('invalid paths', () => {
    it('should reject paths without res:// protocol', () => {
      expect(() => validateResourcePath('/absolute/path')).toThrow('res://');
      expect(() => validateResourcePath('relative/path')).toThrow('res://');
      expect(() => validateResourcePath('file://path')).toThrow('res://');
    });

    it('should reject path traversal attempts', () => {
      expect(() => validateResourcePath('res://../etc/passwd')).toThrow('traversal');
      expect(() => validateResourcePath('res://scripts/../../../etc/passwd')).toThrow('traversal');
      expect(() => validateResourcePath('res://..\\windows\\system32')).toThrow('traversal');
    });

    it('should reject null bytes', () => {
      expect(() => validateResourcePath('res://script\0.gd')).toThrow('Invalid characters');
    });
  });

  describe('with extension filter', () => {
    it('should accept allowed extensions', () => {
      expect(() =>
        validateResourcePath('res://test.gd', { allowedExtensions: ['.gd', '.tscn'] })
      ).not.toThrow();
    });

    it('should reject disallowed extensions', () => {
      expect(() =>
        validateResourcePath('res://test.exe', { allowedExtensions: ['.gd', '.tscn'] })
      ).toThrow('not allowed');
    });
  });

  describe('with prefix filter', () => {
    it('should accept allowed prefixes', () => {
      expect(() =>
        validateResourcePath('res://scripts/test.gd', { allowedPrefixes: ['res://scripts/'] })
      ).not.toThrow();
    });

    it('should reject disallowed prefixes', () => {
      expect(() =>
        validateResourcePath('res://addons/test.gd', { allowedPrefixes: ['res://scripts/'] })
      ).toThrow('not in allowed');
    });
  });
});

describe('validateScriptPath', () => {
  it('should accept .gd files', () => {
    expect(() => validateScriptPath('res://scripts/player.gd')).not.toThrow();
  });

  it('should accept .gdshader files', () => {
    expect(() => validateScriptPath('res://shaders/water.gdshader')).not.toThrow();
  });

  it('should accept .gdshaderinc files', () => {
    expect(() => validateScriptPath('res://shaders/common.gdshaderinc')).not.toThrow();
  });

  it('should reject non-script files', () => {
    expect(() => validateScriptPath('res://scenes/main.tscn')).toThrow('not allowed');
    expect(() => validateScriptPath('res://images/icon.png')).toThrow('not allowed');
  });

  it('should reject path traversal', () => {
    expect(() => validateScriptPath('res://../etc/passwd.gd')).toThrow('traversal');
  });
});

describe('validateScenePath', () => {
  it('should accept .tscn files', () => {
    expect(() => validateScenePath('res://scenes/main.tscn')).not.toThrow();
  });

  it('should accept .scn files', () => {
    expect(() => validateScenePath('res://scenes/player.scn')).not.toThrow();
  });

  it('should reject non-scene files', () => {
    expect(() => validateScenePath('res://scripts/player.gd')).toThrow('not allowed');
    expect(() => validateScenePath('res://images/icon.png')).toThrow('not allowed');
  });

  it('should reject path traversal', () => {
    expect(() => validateScenePath('res://../etc/passwd.tscn')).toThrow('traversal');
  });
});

describe('validateNodePath', () => {
  describe('valid paths', () => {
    it('should accept simple node names', () => {
      expect(() => validateNodePath('Player')).not.toThrow();
      expect(() => validateNodePath('Sprite2D')).not.toThrow();
    });

    it('should accept hierarchical paths', () => {
      expect(() => validateNodePath('Player/Sprite2D')).not.toThrow();
      expect(() => validateNodePath('Root/Child/GrandChild')).not.toThrow();
    });

    it('should accept root reference', () => {
      expect(() => validateNodePath('.')).not.toThrow();
      expect(() => validateNodePath('..')).not.toThrow();
    });

    it('should accept paths with special characters', () => {
      expect(() => validateNodePath('Node_2D')).not.toThrow();
      expect(() => validateNodePath('Node-Name')).not.toThrow();
    });
  });

  describe('invalid paths', () => {
    it('should reject null bytes', () => {
      expect(() => validateNodePath('Player\0')).toThrow('Invalid characters');
    });

    it('should reject newlines', () => {
      expect(() => validateNodePath('Player\nSprite')).toThrow('Invalid characters');
      expect(() => validateNodePath('Player\rSprite')).toThrow('Invalid characters');
    });

    it('should reject excessively long paths', () => {
      const longPath = 'A'.repeat(1001);
      expect(() => validateNodePath(longPath)).toThrow('too long');
    });
  });
});

describe('validateContentSize', () => {
  it('should accept content within default limit', () => {
    const content = 'x'.repeat(100);
    expect(() => validateContentSize(content)).not.toThrow();
  });

  it('should accept content at exactly the limit', () => {
    const content = 'x'.repeat(1_000_000);
    expect(() => validateContentSize(content)).not.toThrow();
  });

  it('should reject content exceeding default limit', () => {
    const content = 'x'.repeat(1_000_001);
    expect(() => validateContentSize(content)).toThrow('too large');
  });

  it('should respect custom limit', () => {
    const content = 'x'.repeat(1000);
    expect(() => validateContentSize(content, 500)).toThrow('too large');
    expect(() => validateContentSize(content, 1000)).not.toThrow();
  });
});

describe('validateIdentifier', () => {
  describe('valid identifiers', () => {
    it('should accept simple names', () => {
      expect(() => validateIdentifier('pressed')).not.toThrow();
      expect(() => validateIdentifier('Node2D')).not.toThrow();
      expect(() => validateIdentifier('_ready')).not.toThrow();
    });

    it('should accept names with underscores', () => {
      expect(() => validateIdentifier('_on_button_pressed')).not.toThrow();
      expect(() => validateIdentifier('my_variable')).not.toThrow();
    });

    it('should accept names with numbers', () => {
      expect(() => validateIdentifier('node2d')).not.toThrow();
      expect(() => validateIdentifier('signal_1')).not.toThrow();
    });
  });

  describe('invalid identifiers', () => {
    it('should reject empty names', () => {
      expect(() => validateIdentifier('')).toThrow('cannot be empty');
    });

    it('should reject null bytes', () => {
      expect(() => validateIdentifier('name\0')).toThrow('Invalid characters');
    });

    it('should reject newlines', () => {
      expect(() => validateIdentifier('name\n')).toThrow('Invalid characters');
      expect(() => validateIdentifier('name\r')).toThrow('Invalid characters');
    });

    it('should reject names starting with numbers', () => {
      expect(() => validateIdentifier('2DNode')).toThrow('Invalid');
    });

    it('should reject names with spaces', () => {
      expect(() => validateIdentifier('my name')).toThrow('Invalid');
    });

    it('should reject names with special characters', () => {
      expect(() => validateIdentifier('my-name')).toThrow('Invalid');
      expect(() => validateIdentifier('my.name')).toThrow('Invalid');
      expect(() => validateIdentifier('my/name')).toThrow('Invalid');
    });

    it('should reject excessively long names', () => {
      const longName = 'a'.repeat(257);
      expect(() => validateIdentifier(longName)).toThrow('too long');
    });
  });

  describe('custom type names', () => {
    it('should include type name in error messages', () => {
      expect(() => validateIdentifier('', 'signal name')).toThrow('signal name cannot be empty');
      expect(() => validateIdentifier('bad-name', 'method name')).toThrow('method name');
    });
  });
});
