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
  validateFilterPattern,
  validateTypeHint,
  validateSettingsCategory,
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

describe('validateFilterPattern', () => {
  describe('valid patterns', () => {
    it('should accept simple patterns', () => {
      expect(() => validateFilterPattern('Node')).not.toThrow();
      expect(() => validateFilterPattern('Node2D')).not.toThrow();
    });

    it('should accept patterns with wildcards', () => {
      expect(() => validateFilterPattern('Node*')).not.toThrow();
      expect(() => validateFilterPattern('*Node')).not.toThrow();
      expect(() => validateFilterPattern('*Node*')).not.toThrow();
      expect(() => validateFilterPattern('Node?D')).not.toThrow();
    });

    it('should accept patterns with dots', () => {
      expect(() => validateFilterPattern('Control.Theme')).not.toThrow();
      expect(() => validateFilterPattern('*.gd')).not.toThrow();
    });

    it('should accept patterns with spaces', () => {
      expect(() => validateFilterPattern('My Node')).not.toThrow();
    });

    it('should accept patterns with hyphens', () => {
      expect(() => validateFilterPattern('my-pattern')).not.toThrow();
    });
  });

  describe('invalid patterns', () => {
    it('should reject empty patterns', () => {
      expect(() => validateFilterPattern('')).toThrow('cannot be empty');
    });

    it('should reject null bytes', () => {
      expect(() => validateFilterPattern('pattern\0')).toThrow('dangerous characters');
    });

    it('should reject newlines', () => {
      expect(() => validateFilterPattern('pattern\n')).toThrow('dangerous characters');
      expect(() => validateFilterPattern('pattern\r')).toThrow('dangerous characters');
    });

    it('should reject excessively long patterns', () => {
      const longPattern = 'a'.repeat(257);
      expect(() => validateFilterPattern(longPattern)).toThrow('too long');
    });

    it('should accept patterns at max length (256)', () => {
      const maxPattern = 'a'.repeat(256);
      expect(() => validateFilterPattern(maxPattern)).not.toThrow();
    });

    it('should reject invalid characters', () => {
      expect(() => validateFilterPattern('pattern$')).toThrow('invalid characters');
      expect(() => validateFilterPattern('pattern@test')).toThrow('invalid characters');
      expect(() => validateFilterPattern('pattern;test')).toThrow('invalid characters');
    });

    it('should reject unicode characters', () => {
      expect(() => validateFilterPattern('Nodé')).toThrow('invalid characters');
      expect(() => validateFilterPattern('ノード')).toThrow('invalid characters');
    });

    it('should accept whitespace-only patterns', () => {
      // Whitespace is allowed in filter patterns (e.g., "My Node")
      expect(() => validateFilterPattern('   ')).not.toThrow();
    });
  });

  describe('custom type names', () => {
    it('should include type name in error messages', () => {
      expect(() => validateFilterPattern('', 'class filter')).toThrow('class filter');
    });
  });
});

describe('validateTypeHint', () => {
  describe('valid type hints', () => {
    it('should accept simple type names', () => {
      expect(() => validateTypeHint('Node2D')).not.toThrow();
      expect(() => validateTypeHint('Control')).not.toThrow();
      expect(() => validateTypeHint('_PrivateType')).not.toThrow();
    });

    it('should accept type names with dots (namespaces)', () => {
      expect(() => validateTypeHint('Control.Theme')).not.toThrow();
      expect(() => validateTypeHint('Resource.SubResource')).not.toThrow();
    });

    it('should accept type names with underscores', () => {
      expect(() => validateTypeHint('My_Custom_Type')).not.toThrow();
    });
  });

  describe('invalid type hints', () => {
    it('should reject empty type hints', () => {
      expect(() => validateTypeHint('')).toThrow('cannot be empty');
    });

    it('should reject null bytes', () => {
      expect(() => validateTypeHint('Node\0')).toThrow('dangerous characters');
    });

    it('should reject newlines', () => {
      expect(() => validateTypeHint('Node\n')).toThrow('dangerous characters');
      expect(() => validateTypeHint('Node\r')).toThrow('dangerous characters');
    });

    it('should reject type hints starting with numbers', () => {
      expect(() => validateTypeHint('2DNode')).toThrow('must be a valid Godot type name');
    });

    it('should reject type hints starting with dots', () => {
      expect(() => validateTypeHint('.Node')).toThrow('must be a valid Godot type name');
      expect(() => validateTypeHint('..Node')).toThrow('must be a valid Godot type name');
    });

    it('should reject type hints with spaces', () => {
      expect(() => validateTypeHint('My Type')).toThrow('must be a valid Godot type name');
    });

    it('should reject type hints with invalid characters', () => {
      expect(() => validateTypeHint('Type-Name')).toThrow('must be a valid Godot type name');
      expect(() => validateTypeHint('Type/Name')).toThrow('must be a valid Godot type name');
      expect(() => validateTypeHint('Type*')).toThrow('must be a valid Godot type name');
    });

    it('should reject excessively long type hints', () => {
      const longHint = 'a'.repeat(257);
      expect(() => validateTypeHint(longHint)).toThrow('too long');
    });

    it('should accept type hints at max length (256)', () => {
      // Must start with letter/underscore, so 'A' + 255 'a's
      const maxHint = 'A' + 'a'.repeat(255);
      expect(() => validateTypeHint(maxHint)).not.toThrow();
    });

    it('should reject trailing dots', () => {
      expect(() => validateTypeHint('Node.')).toThrow('malformed namespace path');
      expect(() => validateTypeHint('Control.Theme.')).toThrow('malformed namespace path');
    });

    it('should reject consecutive dots', () => {
      expect(() => validateTypeHint('Node..Child')).toThrow('malformed namespace path');
      expect(() => validateTypeHint('A..B..C')).toThrow('malformed namespace path');
    });

    it('should reject unicode characters', () => {
      expect(() => validateTypeHint('Nodé')).toThrow('must be a valid Godot type name');
      expect(() => validateTypeHint('ノード')).toThrow('must be a valid Godot type name');
    });
  });
});

describe('validateSettingsCategory', () => {
  describe('valid categories', () => {
    it('should accept simple category names', () => {
      expect(() => validateSettingsCategory('application')).not.toThrow();
      expect(() => validateSettingsCategory('rendering')).not.toThrow();
      expect(() => validateSettingsCategory('_custom')).not.toThrow();
    });

    it('should accept hierarchical categories', () => {
      expect(() => validateSettingsCategory('rendering/quality')).not.toThrow();
      expect(() => validateSettingsCategory('application/config')).not.toThrow();
      expect(() => validateSettingsCategory('a/b/c/d')).not.toThrow();
    });

    it('should accept categories with underscores', () => {
      expect(() => validateSettingsCategory('my_category')).not.toThrow();
      expect(() => validateSettingsCategory('my_category/sub_category')).not.toThrow();
    });
  });

  describe('invalid categories', () => {
    it('should reject empty categories', () => {
      expect(() => validateSettingsCategory('')).toThrow('cannot be empty');
    });

    it('should reject null bytes', () => {
      expect(() => validateSettingsCategory('category\0')).toThrow('dangerous characters');
    });

    it('should reject newlines', () => {
      expect(() => validateSettingsCategory('category\n')).toThrow('dangerous characters');
      expect(() => validateSettingsCategory('category\r')).toThrow('dangerous characters');
    });

    it('should reject categories starting with numbers', () => {
      expect(() => validateSettingsCategory('2d_rendering')).toThrow(
        'must be a valid category path'
      );
    });

    it('should reject categories starting with slashes', () => {
      expect(() => validateSettingsCategory('/application')).toThrow(
        'must be a valid category path'
      );
      expect(() => validateSettingsCategory('//rendering')).toThrow(
        'must be a valid category path'
      );
    });

    it('should reject categories with spaces', () => {
      expect(() => validateSettingsCategory('my category')).toThrow(
        'must be a valid category path'
      );
    });

    it('should reject categories with invalid characters', () => {
      expect(() => validateSettingsCategory('category-name')).toThrow(
        'must be a valid category path'
      );
      expect(() => validateSettingsCategory('category.name')).toThrow(
        'must be a valid category path'
      );
      expect(() => validateSettingsCategory('category*')).toThrow('must be a valid category path');
    });

    it('should reject excessively long categories', () => {
      const longCategory = 'a'.repeat(257);
      expect(() => validateSettingsCategory(longCategory)).toThrow('too long');
    });

    it('should accept categories at max length (256)', () => {
      const maxCategory = 'a'.repeat(256);
      expect(() => validateSettingsCategory(maxCategory)).not.toThrow();
    });

    it('should reject trailing slashes', () => {
      expect(() => validateSettingsCategory('rendering/')).toThrow('malformed path');
      expect(() => validateSettingsCategory('application/config/')).toThrow('malformed path');
    });

    it('should reject consecutive slashes', () => {
      expect(() => validateSettingsCategory('a//b')).toThrow('malformed path');
      expect(() => validateSettingsCategory('rendering//quality')).toThrow('malformed path');
    });

    it('should reject unicode characters', () => {
      expect(() => validateSettingsCategory('catégory')).toThrow('must be a valid category path');
      expect(() => validateSettingsCategory('設定')).toThrow('must be a valid category path');
    });
  });
});
