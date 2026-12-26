import { Project, SourceFile, FunctionDeclaration, MethodDeclaration, ParameterDeclaration, Node, Decorator, JSDoc, SyntaxKind } from 'ts-morph';
import { ExtractedFunction, ParameterInfo } from '../types';

export class AstAnalyzer {
  private project: Project;

  constructor() {
    this.project = new Project({
      compilerOptions: {
        target: 99,
        module: 99,
        experimentalDecorators: true,
        emitDecoratorMetadata: true,
      },
      skipAddingFilesFromTsConfig: true,
    });
  }

  async analyzeDirectory(inputPath: string): Promise<ExtractedFunction[]> {
    this.project.addSourceFilesAtPaths(`${inputPath}/**/*.ts`);
    this.project.addSourceFilesAtPaths(`${inputPath}/**/*.js`);

    // Detect Electron process type for this directory
    const electronProcessType = this.detectDirectoryElectronProcessType(inputPath);

    const functions: ExtractedFunction[] = [];

    for (const sourceFile of this.project.getSourceFiles()) {
      const extracted = this.extractFunctionsFromFile(sourceFile, electronProcessType);
      functions.push(...extracted);
    }

    return functions;
  }

  async analyzeFile(filePath: string): Promise<ExtractedFunction[]> {
    const sourceFile = this.project.addSourceFileAtPath(filePath);
    const electronProcessType = this.detectFileElectronProcessType(sourceFile);
    return this.extractFunctionsFromFile(sourceFile, electronProcessType);
  }

  private extractFunctionsFromFile(sourceFile: SourceFile, electronProcessType: 'main' | 'renderer' | 'none'): ExtractedFunction[] {
    const functions: ExtractedFunction[] = [];

    for (const func of sourceFile.getFunctions()) {
      if (this.shouldIncludeFunction(func)) {
        functions.push(this.extractFunctionInfo(func, electronProcessType));
      }
    }

    for (const cls of sourceFile.getClasses()) {
      for (const method of cls.getMethods()) {
        if (this.shouldIncludeFunction(method)) {
          functions.push(this.extractFunctionInfo(method, electronProcessType));
        }
      }
    }

    return functions;
  }

  private shouldIncludeFunction(func: FunctionDeclaration | MethodDeclaration): boolean {
    if (Node.isFunctionDeclaration(func) && func.isExported()) return true;
    if (Node.isMethodDeclaration(func) && func.hasModifier(SyntaxKind.PublicKeyword)) return true;
    return false;
  }

  private extractFunctionInfo(
    func: FunctionDeclaration | MethodDeclaration,
    electronProcessType: 'main' | 'renderer' | 'none'
  ): ExtractedFunction {
    const name = func.getName();
    const isAsync = func.isAsync();
    const isExported = Node.isFunctionDeclaration(func) ? func.isExported() : 
                        Node.isMethodDeclaration(func) ? func.hasModifier(SyntaxKind.PublicKeyword) : false;
    const returnType = func.getReturnType().getText();
    const decorators = this.extractDecorators(func);
    const jsdoc = this.extractJSDoc(func);

    const parameters: ParameterInfo[] = func.getParameters().map((param: ParameterDeclaration) => {
      const type = param.getType();
      return {
        name: param.getName(),
        type: type.getText(),
        optional: param.isOptional(),
        defaultValue: param.getInitializer()?.getText(),
        description: this.extractParamDescription(jsdoc, param.getName()),
      };
    });

    const description = jsdoc ? jsdoc.getDescription() ?? '' : '';
    return {
      name,
      description,
      parameters,
      returnType,
      isAsync,
      isExported,
      decorators,
      jsdoc: description,
      electronProcessType,
    } as ExtractedFunction;
  }

  private detectDirectoryElectronProcessType(inputPath: string): 'main' | 'renderer' | 'none' {
    this.project.addSourceFilesAtPaths(`${inputPath}/**/*.ts`);
    this.project.addSourceFilesAtPaths(`${inputPath}/**/*.js`);
    
    let fullText = '';
    const sourceFiles = this.project.getSourceFiles();
    for (const sf of sourceFiles) {
      fullText += sf.getFullText() + '\n';
    }
    
    return this.detectElectronProcessTypeFromText(fullText);
  }

  private detectFileElectronProcessType(sourceFile: SourceFile): 'main' | 'renderer' | 'none' {
    const fullText = sourceFile.getFullText();
    return this.detectElectronProcessTypeFromText(fullText);
  }

  private detectElectronProcessTypeFromText(fullText: string): 'main' | 'renderer' | 'none' {
    // Check for Electron main process imports/patterns
    const mainProcessIndicators = [
      "require('electron')",
      "import { app } from 'electron'",
      "import electron from 'electron'",
      "import { BrowserWindow } from 'electron'",
      "import { ipcMain } from 'electron'",
      'app.on("ready"',
      'app.on("window-create"',
      'Menu.setApplicationMenu',
    ];
    
    // Check for renderer process imports/patterns  
    const rendererProcessIndicators = [
      "require('electron').remote",
      "import { ipcRenderer } from 'electron'",
      "import { webContents } from 'electron'",
      'webContents.send',
      'webContents.focus',
      'webContents.reload',
    ];

    let mainScore = 0;
    let rendererScore = 0;

    for (const indicator of mainProcessIndicators) {
      if (fullText.includes(indicator)) {
        mainScore++;
      }
    }

    for (const indicator of rendererProcessIndicators) {
      if (fullText.includes(indicator)) {
        rendererScore++;
      }
    }

    // If both are present, main takes priority for main-process files
    // Otherwise, return the detected type or 'none'
    if (mainScore > 0 && rendererScore === 0) return 'main';
    if (rendererScore > 0 && mainScore === 0) return 'renderer';
    if (mainScore > 0 && rendererScore > 0) return 'main'; // main process takes priority
    return 'none';
  }

  private extractDecorators(func: FunctionDeclaration | MethodDeclaration): string[] {
    if (Node.isMethodDeclaration(func)) {
      const decorators = func.getDecorators();
      return decorators.map((d: Decorator) => d.getName());
    }
    return [];
  }

  private extractJSDoc(func: FunctionDeclaration | MethodDeclaration): JSDoc | undefined {
    const jsdocs = func.getJsDocs();
    return jsdocs.length > 0 ? jsdocs[0] : undefined;
  }

  private extractParamDescription(jsdoc: JSDoc | undefined, paramName: string): string | undefined {
    if (!jsdoc) return undefined;
    const paramTags = jsdoc.getTags();
    for (const paramTag of paramTags) {
      if (paramTag.getTagName() === 'param') {
        const name = (paramTag as any).getName();
        if (name === paramName) {
          const fullText = paramTag.getFullText();
          const match = fullText.match(/@param\s+\w+\s*[-—]?\s*(.+)/);
          return match ? match[1].trim() : '';
        }
      }
    }
    return undefined;
  }
}
