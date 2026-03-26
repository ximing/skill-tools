# html2mk API Documentation

## Command Line Interface

### Synopsis

```bash
html2mk [options]
html2mk --input <file> [options]
html2mk --html <html-string> [options]
```

### Command Arguments

#### Input Options

| Argument | Short | Description |
|----------|-------|-------------|
| `--input` | `-i` | Input HTML file path |
| `--html` | `-h` | HTML content as a string argument |
| `--stdin` | `-s` | Read HTML from standard input |

#### Output Options

| Argument | Short | Description |
|----------|-------|-------------|
| `--output` | `-o` | Output Markdown file path (default: stdout) |
| `--verbose` | `-v` | Enable verbose output |

### Configuration Options

| Argument | Short | Description | Default |
|----------|-------|-------------|---------|
| `--heading-style` | | Heading style: `atx` or `setext` | `atx` |
| `--code-fence` | | Code fence delimiter | ` ``` ` |
| `--gfm` | | Enable GitHub Flavored Markdown | `false` |
| `--bullet` | | Bullet list marker | `-` |
| `--hr` | | Horizontal rule style | `***` |

### Turndown Options

| Argument | Short | Description | Default |
|----------|-------|-------------|---------|
| `--heading-style` | | Setx or Atx style for headings | `atx` |
| `--code-block-style` | | ` fenced` or ` indented` | `fenced` |
| `--bullet` | | Bullet list marker | `-` |
| `--hr` | | Horizontal rule marker | `***` |
| `--br` | | Break line syntax | `  \n` |

## Input/Output Formats

### Input

The tool accepts HTML in the following forms:

1. **File**: Any valid HTML file
2. **String**: HTML content passed as argument
3. **Stdin**: HTML content piped via standard input

### Output

The tool outputs clean Markdown:

- Headings (`#` for atx, `===`/`---` for setext)
- Paragraphs with proper line breaks
- Code blocks with language hints (GFM)
- Lists (ordered and unordered)
- Links and images
- Tables (GFM)
- Inline code and emphasis
- Blockquotes

### Exit Codes

| Code | Description |
|------|-------------|
| `0` | Success |
| `1` | General error |
| `2` | Invalid arguments |
| `3` | File not found |
| `4` | Conversion error |

### Examples

#### Convert a file

```bash
html2mk --input ./index.html --output ./README.md
```

#### Convert from stdin

```bash
curl -s https://example.com | html2mk
```

#### Convert HTML string

```bash
html2mk --html "<h1>Title</h1><p>Content</p>"
```

#### Convert with GFM options

```bash
html2mk --input README.html --gfm --heading-style atx
```
