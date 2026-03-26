import { jest, describe, it, expect } from '@jest/globals';
import { parseArgs } from '../src/cli.js';
import type { CLIArguments } from '../src/cli.js';

describe('cli', () => {
  describe('parseArgs()', () => {
    const baseArgv = ['node', 'html2mk'];

    it('should return empty object for no arguments', () => {
      const args = parseArgs(baseArgv);
      expect(args).toEqual({});
    });

    it('should parse --input option', () => {
      const args = parseArgs([...baseArgv, '--input', 'file.html']);
      expect(args.input).toBe('file.html');
    });

    it('should parse -i short option', () => {
      const args = parseArgs([...baseArgv, '-i', 'file.html']);
      expect(args.input).toBe('file.html');
    });

    it('should parse --html option', () => {
      const args = parseArgs([...baseArgv, '--html', '<p>test</p>']);
      expect(args.html).toBe('<p>test</p>');
    });

    it('should parse -h short option for html', () => {
      const args = parseArgs([...baseArgv, '-h', '<p>test</p>']);
      expect(args.html).toBe('<p>test</p>');
    });

    it('should parse --stdin option', () => {
      const args = parseArgs([...baseArgv, '--stdin']);
      expect(args.stdin).toBe(true);
    });

    it('should parse -s short option for stdin', () => {
      const args = parseArgs([...baseArgv, '-s']);
      expect(args.stdin).toBe(true);
    });

    it('should parse --output option', () => {
      const args = parseArgs([...baseArgv, '--output', 'result.md']);
      expect(args.output).toBe('result.md');
    });

    it('should parse -o short option for output', () => {
      const args = parseArgs([...baseArgv, '-o', 'result.md']);
      expect(args.output).toBe('result.md');
    });

    it('should parse --verbose option', () => {
      const args = parseArgs([...baseArgv, '--verbose']);
      expect(args.verbose).toBe(true);
    });

    it('should parse -v short option for verbose', () => {
      const args = parseArgs([...baseArgv, '-v']);
      expect(args.verbose).toBe(true);
    });

    it('should parse --heading-style option with atx', () => {
      const args = parseArgs([...baseArgv, '--heading-style', 'atx']);
      expect(args.headingStyle).toBe('atx');
    });

    it('should parse --heading-style option with setext', () => {
      const args = parseArgs([...baseArgv, '--heading-style', 'setext']);
      expect(args.headingStyle).toBe('setext');
    });

    it('should parse --code-fence option with backticks', () => {
      const args = parseArgs([...baseArgv, '--code-fence', '```']);
      expect(args.fence).toBe('```');
    });

    it('should parse --code-fence option with tildes', () => {
      const args = parseArgs([...baseArgv, '--code-fence', '~~~']);
      expect(args.fence).toBe('~~~');
    });

    it('should parse --gfm option', () => {
      const args = parseArgs([...baseArgv, '--gfm']);
      expect(args.gfm).toBe(true);
    });

    it('should parse multiple options', () => {
      const args = parseArgs([
        ...baseArgv,
        '--input', 'input.html',
        '--output', 'output.md',
        '--heading-style', 'setext',
        '--gfm',
      ]);
      expect(args.input).toBe('input.html');
      expect(args.output).toBe('output.md');
      expect(args.headingStyle).toBe('setext');
      expect(args.gfm).toBe(true);
    });

    it('should parse mixed short and long options', () => {
      const args = parseArgs([
        ...baseArgv,
        '-i', 'file.html',
        '-o', 'out.md',
        '-v',
        '-s',
      ]);
      expect(args.input).toBe('file.html');
      expect(args.output).toBe('out.md');
      expect(args.verbose).toBe(true);
      expect(args.stdin).toBe(true);
    });

    it('should handle positional arguments (non-flag values)', () => {
      // Non-flag arguments should be ignored
      const args = parseArgs([...baseArgv, 'somefile.html']);
      expect(args).toEqual({});
    });

    it('should handle empty string argument', () => {
      const args = parseArgs([...baseArgv, '--input', '']);
      expect(args.input).toBe('');
    });

    it('should handle consecutive flag arguments', () => {
      const args = parseArgs([...baseArgv, '-v', '-s', '-i', 'file.html']);
      expect(args.verbose).toBe(true);
      expect(args.stdin).toBe(true);
      expect(args.input).toBe('file.html');
    });
  });

  describe('parseArgs() error handling', () => {
    it('should exit with code 2 for unknown options', () => {
      const exitSpy = jest.spyOn(process, 'exit').mockImplementation((() => {}) as () => never);
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      parseArgs(['node', 'html2mk', '--unknown-option']);

      expect(exitSpy).toHaveBeenCalledWith(2);
      expect(consoleErrorSpy).toHaveBeenCalledWith('Unknown option: --unknown-option');

      exitSpy.mockRestore();
      consoleErrorSpy.mockRestore();
    });

    it('should exit with code 2 for short unknown options', () => {
      const exitSpy = jest.spyOn(process, 'exit').mockImplementation((() => {}) as () => never);
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      parseArgs(['node', 'html2mk', '-x']);

      expect(exitSpy).toHaveBeenCalledWith(2);
      expect(consoleErrorSpy).toHaveBeenCalledWith('Unknown option: -x');

      exitSpy.mockRestore();
      consoleErrorSpy.mockRestore();
    });
  });
});
