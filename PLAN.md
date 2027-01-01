# Product development plan

Each round completes one feature or repair. Future items are planned, not implemented claims.

## Current round

electron-integration

## Roadmap

### cli-generation-core — Core CLI Generation from Source Code

Status: done

Acceptance:
- Parse target application source code (TypeScript/JavaScript/Electron)
- Extract commands, arguments, and types from source
- Generate executable CLI with proper argument parsing
- Generated CLI executes target application functions correctly

Implementation: `Set up project structure with TypeScript CLI generator`, `Implemented AST parser using TypeScript Compiler API`, `Created CLI template engine using Commander.js`, `Built Electron app detector and IPC bridge generator`, `Created end-to-end test with sample Electron app`

Tests: `src/analyzer/ast-analyzer.test.ts (5 tests passing)`

### ast-analysis — AST-based Code Analysis

Status: done

Acceptance:
- Parse TypeScript/JavaScript files with Babel/TypeScript compiler API
- Identify exported functions, classes, and decorators
- Extract parameter types, defaults, and documentation

Implementation: `AstAnalyzer class with analyzeDirectory/analyzeFile methods`, `Function and class extraction with decorators`, `Parameter type, default value, and JSDoc documentation extraction`, `8 tests covering export detection, parameter extraction, decorator identification, and type resolution`

Tests: `src/analyzer/ast-analyzer.test.ts (8 tests passing)`

### electron-integration — Electron App Integration

Status: in_progress

Acceptance:
- Detect Electron main/renderer process entry points
- Generate IPC bridge for main↔renderer communication
- Support both CLI invocation and programmatic API

Implementation: `AstAnalyzer detects Electron process type (main/renderer/none)`, `Functions marked with electronProcessType field in ExtractedFunction interface`, `File-level Electron process type detection based on Electron imports`

Tests: `src/analyzer/ast-analyzer.test.ts (15 tests passing, IPC bridge generation verified)`

### cli-template-engine — CLI Template Engine

Status: planned

Acceptance:
- Generate Commander.js / Yargs based CLI structure
- Support subcommands, options, arguments, and validation
- Generate TypeScript definitions for type-safe invocation

---

Alan Vo · [alanvo.net](https://alanvo.net) · [X: @alanvoasi](https://x.com/alanvoasi)
