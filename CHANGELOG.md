# Changelog

## 1.7.0 — work-in-progress checkpoint

Partial code published for continued development. Known issues: STATUS.md.

## 1.6.0 — work-in-progress checkpoint

Partial code published for continued development. Known issues: STATUS.md.

## 1.5.0 — work-in-progress checkpoint

Partial code published for continued development. Known issues: STATUS.md.

## 1.4.0 - 2026-12-15

### Added
- Electron App Integration: Detect Electron main/renderer process entry points
- IPC bridge generation for main↔renderer communication
  - ipcMain handlers for main process functions
  - ipcRenderer send/invoke functions for renderer process functions
- CliCommand type updated with ipcBridge field

### Modified
- AstAnalyzer: Electron process type detection integrated into analyzeDirectory/analyzeFile
- CliGenerator: IPC bridge generation added to CLI code output
- Types: Added ipcBridge?: string to CliCommand interface

## 1.3.0 - 2026-10-27

### Added
- Core CLI generation from source code analysis
- AST-based code analysis with TypeScript Compiler API
- Electron main/renderer process detection

## 1.2.0

### Fixed
- AST parser parameter type extraction

## 1.1.0

### Added
- CLI template engine with Commander.js
- Programmatic and CLI invocation support

## 1.0.0

### Added
- Initial project structure

---

Alan Vo · [alanvo.net](https://alanvo.net) · [X: @alanvoasi](https://x.com/alanvoasi)
