# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a **pnpm workspace monorepo** powered by TurboRepo. The project builds LLM Agent systems with MCP (Model Context Protocol) integration.

## Commands

```bash
pnpm build        # Build all packages and apps
pnpm dev          # Run development mode (watch mode, concurrency 20)
pnpm test         # Run tests across all packages
pnpm lint         # Lint all packages
pnpm lint:fix     # Auto-fix linting issues
pnpm format       # Format all TypeScript/Markdown/CSS files with Prettier
pnpm typecheck    # TypeScript type checking across all packages
pnpm clean        # Clean build artifacts
```

## Architecture

### Workspace Structure

```

tools
├── logger/        # Shared logger utility
├── core/          # Core functionality
```
