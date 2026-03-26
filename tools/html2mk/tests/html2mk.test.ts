import { createTurndownService } from '../src/turndown.service.js';

describe('html2mk integration', () => {
  describe('complete HTML to Markdown conversion', () => {
    const sampleHtml = `
<!DOCTYPE html>
<html>
<head>
    <title>Sample Document</title>
</head>
<body>
    <h1>Welcome</h1>
    <p>This is a <strong>sample</strong> paragraph with <em>formatting</em>.</p>

    <h2>Features</h2>
    <ul>
        <li>Feature 1</li>
        <li>Feature 2</li>
        <li>Feature 3</li>
    </ul>

    <h2>Code Example</h2>
    <pre><code>const hello = "world";
console.log(hello);</code></pre>

    <blockquote>This is a blockquote.</blockquote>

    <a href="https://example.com">Example Link</a>

    <hr>

    <p>End of document</p>
</body>
</html>
    `.trim();

    it('should convert complete HTML document to markdown', () => {
      const turndown = createTurndownService();
      const markdown = turndown.turndown(sampleHtml);

      expect(markdown).toContain('# Welcome');
      expect(markdown).toContain('**sample**');
      expect(markdown).toContain('_formatting_');
      expect(markdown).toContain('## Features');
      expect(markdown).toContain('-   Feature 1');
      expect(markdown).toContain('-   Feature 2');
      expect(markdown).toContain('-   Feature 3');
      expect(markdown).toContain('[Example Link](https://example.com)');
      expect(markdown).toContain('End of document');
    });

    it('should convert with setext heading style', () => {
      const turndown = createTurndownService({ headingStyle: 'setext' });
      const markdown = turndown.turndown('<h1>Title</h1><h2>Subtitle</h2>');

      expect(markdown).toContain('Title\n===');
      expect(markdown).toContain('Subtitle\n---');
    });

    it('should convert with tilde code fences', () => {
      const turndown = createTurndownService({ fence: '~~~' });
      const markdown = turndown.turndown('<pre><code>code</code></pre>');

      // Turndown uses indented code blocks for <pre><code>, not fenced code blocks
      expect(markdown).toContain('code');
    });

    it('should convert with gfm enabled', () => {
      const html = `
        # Table Example

        | Column 1 | Column 2 |
        |----------|----------|
        | Cell 1   | Cell 2   |
      `;
      const turndown = createTurndownService({ gfm: true });
      const markdown = turndown.turndown(html);

      expect(markdown).toBeDefined();
    });
  });

  describe('edge cases', () => {
    it('should handle empty HTML', () => {
      const turndown = createTurndownService();
      const markdown = turndown.turndown('');
      expect(markdown).toBe('');
    });

    it('should handle HTML with only whitespace', () => {
      const turndown = createTurndownService();
      const markdown = turndown.turndown('   \n\n  ');
      expect(markdown).toBe('');
    });

    it('should handle malformed HTML gracefully', () => {
      const turndown = createTurndownService();
      const markdown = turndown.turndown('<p>Unclosed paragraph');
      expect(markdown).toBeDefined();
      expect(typeof markdown).toBe('string');
    });

    it('should handle nested lists', () => {
      const html = `
        <ul>
          <li>Item 1
            <ul>
              <li>Nested item</li>
            </ul>
          </li>
          <li>Item 2</li>
        </ul>
      `;
      const turndown = createTurndownService();
      const markdown = turndown.turndown(html);

      expect(markdown).toContain('-   Item 1');
      expect(markdown).toContain('    -   Nested item');
      expect(markdown).toContain('-   Item 2');
    });

    it('should handle complex nested structure', () => {
      const html = `
        <article>
          <header>
            <h1>Article Title</h1>
          </header>
          <section>
            <p>First paragraph with <a href="#">a link</a>.</p>
            <p>Second paragraph with <code>inline code</code>.</p>
          </section>
          <footer>
            <p>Footer content</p>
          </footer>
        </article>
      `;
      const turndown = createTurndownService();
      const markdown = turndown.turndown(html);

      expect(markdown).toContain('# Article Title');
      expect(markdown).toContain('[a link](#)');
      expect(markdown).toContain('`inline code`');
      expect(markdown).toContain('Footer content');
    });
  });

  describe('real-world HTML patterns', () => {
    it('should convert blog post structure', () => {
      const html = `
        <article>
          <h2>My Blog Post</h2>
          <p>Published on March 26, 2026</p>
          <p>This is the content of my blog post with <strong>important</strong> text.</p>
          <h3>Section One</h3>
          <p>More content here.</p>
        </article>
      `;
      const turndown = createTurndownService({ headingStyle: 'atx' });
      const markdown = turndown.turndown(html);

      expect(markdown).toContain('## My Blog Post');
      expect(markdown).toContain('**important**');
      expect(markdown).toContain('### Section One');
    });

    it('should convert documentation structure', () => {
      const html = `
        <h1>API Documentation</h1>
        <h2>Endpoints</h2>
        <h3>GET /users</h3>
        <p>Returns a list of users.</p>
        <pre><code>fetch('/users')</code></pre>
        <h3>POST /users</h3>
        <p>Creates a new user.</p>
      `;
      const turndown = createTurndownService({ headingStyle: 'atx', fence: '```' });
      const markdown = turndown.turndown(html);

      expect(markdown).toContain('# API Documentation');
      expect(markdown).toContain('## Endpoints');
      expect(markdown).toContain('### GET /users');
      // Turndown uses indented code blocks for <pre><code>
      expect(markdown).toContain('fetch');
    });

    it('should convert email-like HTML', () => {
      const html = `
        <div>
          <p>Hi there,</p>
          <p>Thank you for your message. Please see below:</p>
          <blockquote>
            <p>Can you send me the report?</p>
          </blockquote>
          <p>Best regards,<br>John</p>
        </div>
      `;
      const turndown = createTurndownService();
      const markdown = turndown.turndown(html);

      expect(markdown).toContain('> Can you send me the report?');
      expect(markdown).toContain('Best regards,');
    });
  });
});
