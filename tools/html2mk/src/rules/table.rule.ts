import { DOMParser } from 'linkedom';

/**
 * Table rule interface for detecting and handling complex tables
 * Rules operate on HTML strings parsed via linkedom for Node.js ESM compatibility
 */
export interface TableRule {
  name: string;
  priority: number; // Higher number = higher priority
  match(tableHtml: string): boolean;
  getReplacement(tableHtml: string): string;
}

/**
 * TableRuleEngine processes tables through a chain of rules
 */
export class TableRuleEngine {
  private rules: TableRule[] = [];

  /**
   * Register a rule with the engine
   */
  registerRule(rule: TableRule): void {
    this.rules.push(rule);
    // Sort by priority (higher first)
    this.rules.sort((a, b) => b.priority - a.priority);
  }

  /**
   * Process a table HTML string through all matching rules
   * Returns the replacement content (original HTML or converted Markdown)
   */
  process(tableHtml: string): string {
    for (const rule of this.rules) {
      if (rule.match(tableHtml)) {
        return rule.getReplacement(tableHtml);
      }
    }
    // No rule matched - return original HTML
    return tableHtml;
  }
}

/**
 * Parse HTML string and return the table element
 */
function parseHtml(html: string): Element {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  return doc.querySelector('table')!;
}

// ---------------------------------------------------
// Built-in Table Rules
// ---------------------------------------------------

/**
 * MergedCellRule - Detects tables with colspan or rowspan > 1
 */
export class MergedCellRule implements TableRule {
  name = 'merged-cell';
  priority = 100;

  match(tableHtml: string): boolean {
    const table = parseHtml(tableHtml);
    const cells = table.querySelectorAll('td, th');
    for (const cell of cells) {
      const colspan = parseInt(cell.getAttribute('colspan') || '1', 10);
      const rowspan = parseInt(cell.getAttribute('rowspan') || '1', 10);
      if (colspan > 1 || rowspan > 1) {
        return true;
      }
    }
    return false;
  }

  getReplacement(tableHtml: string): string {
    // Return original HTML to preserve merged cell structure
    return tableHtml;
  }
}

/**
 * NestedTableRule - Detects tables nested inside table cells
 */
export class NestedTableRule implements TableRule {
  name = 'nested-table';
  priority = 90;

  match(tableHtml: string): boolean {
    const table = parseHtml(tableHtml);
    const cells = table.querySelectorAll('td, th');
    for (const cell of cells) {
      if (cell.querySelector('table')) {
        return true;
      }
    }
    return false;
  }

  getReplacement(tableHtml: string): string {
    // Return original HTML to preserve nested table structure
    return tableHtml;
  }
}

/**
 * RichContentRule - Detects cells containing non-plain-text HTML content
 */
export class RichContentRule implements TableRule {
  name = 'rich-content';
  priority = 80;

  match(tableHtml: string): boolean {
    const table = parseHtml(tableHtml);
    const cells = table.querySelectorAll('td, th');
    for (const cell of cells) {
      // Check for HTML tags inside cell (excluding whitespace-only content)
      const innerHTML = cell.innerHTML.trim();
      if (innerHTML !== cell.textContent?.trim()) {
        // Contains HTML tags like <a>, <strong>, <em>, <img>, etc.
        if (/<\/?[a-z][^>]*>/i.test(innerHTML)) {
          return true;
        }
      }
    }
    return false;
  }

  getReplacement(tableHtml: string): string {
    // Return original HTML to preserve rich content structure
    return tableHtml;
  }
}

/**
 * Default rule engine instance with built-in rules registered
 */
export function createTableRuleEngine(): TableRuleEngine {
  const engine = new TableRuleEngine();
  engine.registerRule(new MergedCellRule());
  engine.registerRule(new NestedTableRule());
  engine.registerRule(new RichContentRule());
  return engine;
}
