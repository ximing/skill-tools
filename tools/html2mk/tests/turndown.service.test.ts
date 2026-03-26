import { createTurndownService, convert } from '../src/turndown.service.js';

describe('turndown.service', () => {
  describe('createTurndownService()', () => {
    it('should create a TurndownService instance with default options', () => {
      const service = createTurndownService();
      expect(service).toBeDefined();
      expect(typeof service.turndown).toBe('function');
    });

    it('should create a TurndownService with custom heading style', () => {
      const service = createTurndownService({ headingStyle: 'setext' });
      expect(service).toBeDefined();
    });

    it('should create a TurndownService with custom fence', () => {
      const service = createTurndownService({ fence: '~~~' });
      expect(service).toBeDefined();
    });

    it('should create a TurndownService with custom bulletListMarker', () => {
      const service = createTurndownService({ bulletListMarker: '+' });
      expect(service).toBeDefined();
    });

    it('should create a TurndownService with custom hr', () => {
      const service = createTurndownService({ hr: '---' });
      expect(service).toBeDefined();
    });

    it('should create a TurndownService with gfm enabled', () => {
      const service = createTurndownService({ gfm: true });
      expect(service).toBeDefined();
    });

    it('should create a TurndownService with multiple options', () => {
      const service = createTurndownService({
        headingStyle: 'setext',
        fence: '~~~',
        bulletListMarker: '+',
        hr: '---',
        gfm: true,
      });
      expect(service).toBeDefined();
    });
  });

  describe('convert()', () => {
    it('should convert simple HTML to markdown', () => {
      const html = '<p>Hello World</p>';
      const markdown = convert(html);
      expect(markdown).toBe('Hello World');
    });

    it('should convert heading with atx style (default)', () => {
      const html = '<h1>Title</h1>';
      const markdown = convert(html, { headingStyle: 'atx' });
      expect(markdown).toMatch(/^# Title/);
    });

    it('should convert heading with setext style', () => {
      const html = '<h1>Title</h1>';
      const markdown = convert(html, { headingStyle: 'setext' });
      expect(markdown).toMatch(/^Title\s*\n===/);
    });

    it('should convert bold text', () => {
      const html = '<strong>bold text</strong>';
      const markdown = convert(html);
      expect(markdown).toBe('**bold text**');
    });

    it('should convert italic text', () => {
      const html = '<em>italic text</em>';
      const markdown = convert(html);
      expect(markdown).toBe('_italic text_');
    });

    it('should convert code block with default fence', () => {
      const html = '<pre><code>code here</code></pre>';
      const markdown = convert(html);
      // Turndown uses indented code blocks for <pre><code>
      expect(markdown).toMatch(/^    code here$/);
    });

    it('should convert code block with tilde fence', () => {
      const html = '<pre><code>code here</code></pre>';
      const markdown = convert(html, { fence: '~~~' });
      // Turndown uses indented code blocks for <pre><code>, not fenced
      expect(markdown).toMatch(/^    code here$/);
    });

    it('should convert ordered list', () => {
      const html = '<ol><li>item 1</li><li>item 2</li></ol>';
      const markdown = convert(html);
      expect(markdown).toContain('1.  item 1');
      expect(markdown).toContain('2.  item 2');
    });

    it('should convert unordered list with default marker', () => {
      const html = '<ul><li>item</li></ul>';
      const markdown = convert(html);
      expect(markdown).toMatch(/^-   item/);
    });

    it('should convert unordered list with custom marker', () => {
      const html = '<ul><li>item</li></ul>';
      const markdown = convert(html, { bulletListMarker: '+' });
      expect(markdown).toMatch(/^\+   item/);
    });

    it('should convert horizontal rule with default style', () => {
      const html = '<hr>';
      const markdown = convert(html);
      expect(markdown.trim()).toBe('***');
    });

    it('should convert horizontal rule with custom style', () => {
      const html = '<hr>';
      const markdown = convert(html, { hr: '---' });
      expect(markdown.trim()).toBe('---');
    });

    it('should convert link', () => {
      const html = '<a href="https://example.com">Example</a>';
      const markdown = convert(html);
      expect(markdown).toBe('[Example](https://example.com)');
    });

    it('should convert image', () => {
      const html = '<img src="image.png" alt="Image alt">';
      const markdown = convert(html);
      expect(markdown).toBe('![Image alt](image.png)');
    });

    it('should convert blockquote', () => {
      const html = '<blockquote>Quote text</blockquote>';
      const markdown = convert(html);
      expect(markdown).toMatch(/^> Quote text/);
    });

    it('should handle nested elements', () => {
      const html = '<p><strong>bold</strong> and <em>italic</em></p>';
      const markdown = convert(html);
      expect(markdown).toContain('**bold**');
      expect(markdown).toContain('_italic_');
    });
  });

  describe('gfm option', () => {
    it('should enable tables rule when gfm is true', () => {
      const html = '<table><tr><td>cell</td></tr></table>';
      const markdown = convert(html, { gfm: true });
      expect(markdown).toBeDefined();
    });

    it('should handle gfm: false (default)', () => {
      const html = '<table><tr><td>cell</td></tr></table>';
      const markdown = convert(html, { gfm: false });
      expect(markdown).toBeDefined();
    });
  });
});
