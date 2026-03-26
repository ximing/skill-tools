import TurndownService from 'turndown';
import { TableRuleEngine, createTableRuleEngine } from './rules/table.rule.js';

/**
 * Default Turndown options
 */
export interface TurndownOptions {
  headingStyle?: 'atx' | 'setext';
  fence?: '```' | '~~~';
  bulletListMarker?: '-' | '+' | '*';
  hr?: string;
  tableRuleEngine?: TableRuleEngine;
}

/**
 * Creates a configured TurndownService instance
 */
export function createTurndownService(options: TurndownOptions = {}): TurndownService {
  const {
    headingStyle = 'atx',
    fence = '```',
    bulletListMarker = '-',
    hr = '***',
    tableRuleEngine,
  } = options;

  const turndown = new TurndownService({
    headingStyle,
    fence,
    bulletListMarker,
    hr,
  });

  // Use custom rule engine if provided, otherwise use default
  const ruleEngine = tableRuleEngine || createTableRuleEngine();

  // Override table conversion to use rule engine
  // The filter checks for TABLE elements and the replacement
  // processes them through the rule engine
  turndown.addRule('table', {
    filter: (node: Node) => {
      return node.nodeName === 'TABLE';
    },
    replacement: (content: string, node: Node) => {
      // Get the outerHTML from the domino node (Turndown's internal representation)
      const tableHtml = (node as Element).outerHTML || '';
      // Process table through rule engine
      return ruleEngine.process(tableHtml);
    },
  });

  return turndown;
}

/**
 * Convert HTML to Markdown
 */
export function convert(html: string, options?: TurndownOptions): string {
  const service = createTurndownService(options);
  return service.turndown(html);
}

export { TableRuleEngine, createTableRuleEngine } from './rules/table.rule.js';

export default TurndownService;
