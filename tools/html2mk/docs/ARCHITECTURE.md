# html2mk Architecture

## Project Overview

html2mk is a CLI tool that converts HTML content to Markdown format. It provides a simple command-line interface for quick HTML-to-Markdown conversions, with support for various HTML elements and configurable output options.

## Technology Stack

- **Runtime**: Node.js (ES Modules)
- **Language**: TypeScript
- **HTML Conversion**: [Turndown](https://github.com/mixmark-io/turndown) - A Markdown converter written in JavaScript
- **CLI Parser**: Built-in Node.js argument parsing

## CLI Usage Examples

### Basic Usage

```bash
# Convert HTML from stdin
echo "<h1>Hello World</h1>" | html2mk

# Convert a file
html2mk --input index.html

# Convert and save to file
html2mk --input index.html --output README.md

# Convert HTML string directly
html2mk --html "<p>This is a <strong>paragraph</strong></p>"
```

### Advanced Options

```bash
# Use specific heading style
html2mk --input page.html --heading-style atx

# Enable git-flavored markdown
html2mk --input page.html --gfm

# Customize code fence style
html2mk --input page.html --code-fence "```"

# Verbose output
html2mk --input page.html --verbose
```

## Directory Structure

```
tools/html2mk/
├── docs/
│   ├── ARCHITECTURE.md    # This file
│   └── API.md            # API documentation
├── src/
│   └── index.ts          # CLI entry point
├── tests/
│   └── index.test.ts     # Unit tests
├── package.json          # Package configuration
└── tsconfig.json         # TypeScript configuration
```

## API Design

### Core Modules

#### CLI Entry Point (`src/index.ts`)

- Parses command-line arguments using a custom argument parser
- Routes to appropriate conversion functions based on input type
- Handles input/output file operations
- Provides user-friendly error messages

#### Conversion Engine

The conversion engine wraps Turndown with custom options:

- `convert(html: string, options?: ConvertOptions): string` - Main conversion function
- `ConvertOptions` interface for configuring conversion behavior

### Data Flow

```
User Input (CLI)
    │
    ▼
Argument Parsing
    │
    ▼
Input Resolution (stdin / file / string)
    │
    ▼
Turndown Conversion
    │
    ▼
Output Handling (stdout / file)
```

### Error Handling

- Invalid HTML: Display syntax error with line number
- File not found: Clear error message with suggested action
- Conversion errors: Graceful fallback with partial output option

## Table Rule System

### Overview

The table rule system is an extensible architecture for detecting and handling complex HTML tables that cannot be accurately converted to Markdown. When a complex table is detected, the system preserves the original HTML instead of producing malformed Markdown.

### Architecture

```
HTML Table
    │
    ▼
TableRuleEngine
    │
    ├── MergedCellRule (priority: 100)
    ├── NestedTableRule (priority: 90)
    └── RichContentRule (priority: 80)
    │
    ▼
First Matching Rule → Return Original HTML
No Match → Standard Turndown Conversion
```

### Core Interfaces

#### TableRule Interface

```typescript
interface TableRule {
  name: string;
  priority: number;  // Higher = checked first
  match(tableHtml: string): boolean;
  getReplacement(tableHtml: string): string;
}
```

#### TableRuleEngine

```typescript
class TableRuleEngine {
  registerRule(rule: TableRule): void;
  process(tableHtml: string): string;  // Returns HTML or Markdown
}
```

### Built-in Rules

| Rule | Priority | Detection Criteria |
|------|----------|-------------------|
| MergedCellRule | 100 | colspan > 1 or rowspan > 1 |
| NestedTableRule | 90 | Table element inside td/th |
| RichContentRule | 80 | HTML tags inside cell content |

### Extending the Rule System

To add a custom rule:

1. Implement the `TableRule` interface
2. Register with the rule engine:

```typescript
import { createTableRuleEngine } from './rules/table.rule.js';

const engine = createTableRuleEngine();
engine.registerRule({
  name: 'custom-rule',
  priority: 110,  // Higher than built-in rules
  match(tableHtml) { /* detection logic, returns boolean */ },
  getReplacement(tableHtml) { /* return HTML string */ },
});
```

### Directory Structure (Updated)

```
tools/html2mk/
├── docs/
│   ├── ARCHITECTURE.md    # This file
│   └── API.md            # API documentation
├── src/
│   ├── index.ts          # CLI entry point
│   ├── cli.ts            # CLI argument parsing
│   ├── turndown.service.ts # Turndown wrapper with rule engine
│   └── rules/
│       └── table.rule.ts # Table rule system
├── tests/
│   ├── cli.test.ts       # CLI tests
│   ├── html2mk.test.ts   # Main conversion tests
│   ├── table.rule.test.ts # Table rule tests
│   └── turndown.service.test.ts # Service tests
├── jest.config.cjs       # Jest configuration
├── package.json          # Package configuration
└── tsconfig.json         # TypeScript configuration
```
