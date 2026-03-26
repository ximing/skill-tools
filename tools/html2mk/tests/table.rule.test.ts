import {
  TableRuleEngine,
  MergedCellRule,
  NestedTableRule,
  RichContentRule,
  createTableRuleEngine,
} from '../src/rules/table.rule.js';

describe('table.rule', () => {
  describe('MergedCellRule', () => {
    const rule = new MergedCellRule();

    it('should match table with colspan > 1', () => {
      const tableHtml = '<table><tr><td colspan="2">merged cell</td></tr></table>';
      expect(rule.match(tableHtml)).toBe(true);
    });

    it('should match table with rowspan > 1', () => {
      const tableHtml = '<table><tr><td rowspan="2">merged cell</td></tr></table>';
      expect(rule.match(tableHtml)).toBe(true);
    });

    it('should match table with both colspan and rowspan > 1', () => {
      const tableHtml = '<table><tr><td colspan="2" rowspan="2">merged cell</td></tr></table>';
      expect(rule.match(tableHtml)).toBe(true);
    });

    it('should not match table without merged cells', () => {
      const tableHtml = '<table><tr><td>cell 1</td><td>cell 2</td></tr></table>';
      expect(rule.match(tableHtml)).toBe(false);
    });

    it('should not match table with colspan = 1', () => {
      const tableHtml = '<table><tr><td colspan="1">cell</td></tr></table>';
      expect(rule.match(tableHtml)).toBe(false);
    });

    it('should not match table with rowspan = 1', () => {
      const tableHtml = '<table><tr><td rowspan="1">cell</td></tr></table>';
      expect(rule.match(tableHtml)).toBe(false);
    });

    it('should return original HTML as replacement', () => {
      const tableHtml = '<table><tr><td colspan="2">merged</td></tr></table>';
      const replacement = rule.getReplacement(tableHtml);
      expect(replacement).toBe(tableHtml);
    });
  });

  describe('NestedTableRule', () => {
    const rule = new NestedTableRule();

    it('should match table with nested table inside td', () => {
      const tableHtml = '<table><tr><td><table><tr><td>nested</td></tr></table></td></tr></table>';
      expect(rule.match(tableHtml)).toBe(true);
    });

    it('should match table with nested table inside th', () => {
      const tableHtml = '<table><tr><th><table><tr><td>nested</td></tr></table></th></tr></table>';
      expect(rule.match(tableHtml)).toBe(true);
    });

    it('should not match table without nested tables', () => {
      const tableHtml = '<table><tr><td>cell 1</td><td>cell 2</td></tr></table>';
      expect(rule.match(tableHtml)).toBe(false);
    });

    it('should return original HTML as replacement', () => {
      const tableHtml = '<table><tr><td><table><tr><td>nested</td></tr></table></td></tr></table>';
      const replacement = rule.getReplacement(tableHtml);
      expect(replacement).toBe(tableHtml);
    });
  });

  describe('RichContentRule', () => {
    const rule = new RichContentRule();

    it('should match table with <a> tag inside td', () => {
      const tableHtml = '<table><tr><td><a href="https://example.com">link</a></td></tr></table>';
      expect(rule.match(tableHtml)).toBe(true);
    });

    it('should match table with <strong> tag inside td', () => {
      const tableHtml = '<table><tr><td><strong>bold text</strong></td></tr></table>';
      expect(rule.match(tableHtml)).toBe(true);
    });

    it('should match table with <img> tag inside td', () => {
      const tableHtml = '<table><tr><td><img src="image.png" alt="image"></td></tr></table>';
      expect(rule.match(tableHtml)).toBe(true);
    });

    it('should match table with <em> tag inside td', () => {
      const tableHtml = '<table><tr><td><em>italic text</em></td></tr></table>';
      expect(rule.match(tableHtml)).toBe(true);
    });

    it('should not match table with only plain text', () => {
      const tableHtml = '<table><tr><td>plain text</td></tr></table>';
      expect(rule.match(tableHtml)).toBe(false);
    });

    it('should not match table with whitespace-only content', () => {
      const tableHtml = '<table><tr><td>   </td></tr></table>';
      expect(rule.match(tableHtml)).toBe(false);
    });

    it('should return original HTML as replacement', () => {
      const tableHtml = '<table><tr><td><a href="https://example.com">link</a></td></tr></table>';
      const replacement = rule.getReplacement(tableHtml);
      expect(replacement).toBe(tableHtml);
    });
  });

  describe('TableRuleEngine', () => {
    it('should process rules in priority order (higher priority first)', () => {
      const engine = new TableRuleEngine();

      // Create a mock rule with priority 150 (higher than MergedCellRule's 100)
      const highPriorityRule = {
        name: 'high-priority',
        priority: 150,
        match: () => true,
        getReplacement: () => 'high-priority-result',
      };

      // Create a mock rule with priority 50 (lower than MergedCellRule)
      const lowPriorityRule = {
        name: 'low-priority',
        priority: 50,
        match: () => true,
        getReplacement: () => 'low-priority-result',
      };

      engine.registerRule(highPriorityRule);
      engine.registerRule(lowPriorityRule);

      // Since highPriorityRule has priority 150 and matches first, it should be used
      const tableHtml = '<table><tr><td>cell</td></tr></table>';
      const result = engine.process(tableHtml);
      expect(result).toBe('high-priority-result');
    });

    it('should return result from first matching rule', () => {
      const engine = new TableRuleEngine();

      const firstRule = {
        name: 'first',
        priority: 100,
        match: () => true,
        getReplacement: () => 'first-result',
      };

      const secondRule = {
        name: 'second',
        priority: 90,
        match: () => true,
        getReplacement: () => 'second-result',
      };

      engine.registerRule(secondRule);
      engine.registerRule(firstRule);

      const tableHtml = '<table><tr><td>cell</td></tr></table>';
      const result = engine.process(tableHtml);
      expect(result).toBe('first-result');
    });

    it('should return original HTML when no rule matches', () => {
      const engine = new TableRuleEngine();

      const nonMatchingRule = {
        name: 'non-matching',
        priority: 100,
        match: () => false,
        getReplacement: () => 'should-not-be-called',
      };

      engine.registerRule(nonMatchingRule);

      const tableHtml = '<table><tr><td>cell</td></tr></table>';
      const result = engine.process(tableHtml);
      expect(result).toBe(tableHtml);
    });

    it('should process merged cell table with MergedCellRule', () => {
      const engine = createTableRuleEngine();
      const tableHtml = '<table><tr><td colspan="2">merged</td></tr></table>';
      const result = engine.process(tableHtml);
      expect(result).toBe(tableHtml);
    });

    it('should process nested table with NestedTableRule', () => {
      const engine = createTableRuleEngine();
      const tableHtml = '<table><tr><td><table><tr><td>nested</td></tr></table></td></tr></table>';
      const result = engine.process(tableHtml);
      expect(result).toBe(tableHtml);
    });

    it('should process rich content table with RichContentRule', () => {
      const engine = createTableRuleEngine();
      const tableHtml = '<table><tr><td><a href="https://example.com">link</a></td></tr></table>';
      const result = engine.process(tableHtml);
      expect(result).toBe(tableHtml);
    });

    it('should return original HTML for simple table with no matching rules', () => {
      const engine = createTableRuleEngine();
      const tableHtml = '<table><tr><td>plain text</td></tr></table>';
      const result = engine.process(tableHtml);
      expect(result).toBe(tableHtml);
    });
  });
});
