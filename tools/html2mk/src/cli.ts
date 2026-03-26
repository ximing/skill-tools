import * as readline from 'readline';
import * as fs from 'fs';
import { createTurndownService, TurndownOptions } from './turndown.service.js';

/**
 * CLI argument parser interface
 */
export interface CLIArguments {
  input?: string;
  html?: string;
  stdin?: boolean;
  output?: string;
  verbose?: boolean;
  headingStyle?: 'atx' | 'setext';
  fence?: '```' | '~~~';
  gfm?: boolean;
}

/**
 * Parse command line arguments
 */
export function parseArgs(argv: string[]): CLIArguments {
  const args: CLIArguments = {};

  for (let i = 2; i < argv.length; i++) {
    const arg = argv[i];

    switch (arg) {
      case '--input':
      case '-i':
        args.input = argv[++i];
        break;
      case '--html':
      case '-h':
        args.html = argv[++i];
        break;
      case '--stdin':
      case '-s':
        args.stdin = true;
        break;
      case '--output':
      case '-o':
        args.output = argv[++i];
        break;
      case '--verbose':
      case '-v':
        args.verbose = true;
        break;
      case '--heading-style':
        args.headingStyle = argv[++i] as 'atx' | 'setext';
        break;
      case '--code-fence':
        args.fence = argv[++i] as '```' | '~~~';
        break;
      case '--gfm':
        args.gfm = true;
        break;
      default:
        if (arg.startsWith('-')) {
          console.error(`Unknown option: ${arg}`);
          process.exit(2);
        }
    }
  }

  return args;
}

/**
 * Convert CLI arguments to Turndown options
 */
function toTurndownOptions(args: CLIArguments): TurndownOptions {
  return {
    headingStyle: args.headingStyle,
    fence: args.fence,
  };
}

/**
 * Read input from stdin
 */
export function readStdin(): Promise<string> {
  return new Promise((resolve, reject) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
      terminal: false,
    });

    let html = '';

    rl.on('line', (line) => {
      html += line + '\n';
    });

    rl.on('close', () => {
      resolve(html);
    });

    rl.on('error', reject);
  });
}

/**
 * Read HTML content from various sources
 */
export async function getHtmlContent(args: CLIArguments): Promise<string> {
  if (args.stdin) {
    return readStdin();
  }

  if (args.html) {
    return args.html;
  }

  if (args.input) {
    try {
      return fs.readFileSync(args.input, 'utf-8');
    } catch {
      console.error(`Error: File not found: ${args.input}`);
      process.exit(3);
    }
  }

  // Default: read from stdin if not a TTY
  if (!process.stdin.isTTY) {
    return readStdin();
  }

  console.error('Error: No input provided. Use --stdin, --html, or --input');
  process.exit(5);
}

/**
 * Main CLI run function
 */
export async function run(argv: string[]): Promise<void> {
  const args = parseArgs(argv);

  if (args.verbose) {
    console.error('html2mk v1.0.0');
    console.error('Arguments:', JSON.stringify(args, null, 2));
  }

  try {
    const html = await getHtmlContent(args);
    const turndown = createTurndownService(toTurndownOptions(args));
    const markdown = turndown.turndown(html);

    if (args.output) {
      fs.writeFileSync(args.output, markdown, 'utf-8');
      if (args.verbose) {
        console.error(`Output written to: ${args.output}`);
      }
    } else {
      console.log(markdown);
    }

    process.exit(0);
  } catch (err) {
    console.error(`Conversion error: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(4);
  }
}
