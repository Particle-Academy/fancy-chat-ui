import ts from "typescript";

export interface EntryExports {
  /** Names that exist at runtime: functions and constants. */
  values: string[];
  /** Names that exist only for the type checker: interfaces and type aliases. */
  types: string[];
}

/** What a built declaration file exports, read by the TypeScript compiler. */
export function exportsOf(declarationFile: string): EntryExports {
  const program = ts.createProgram([declarationFile], {
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    target: ts.ScriptTarget.ES2022,
    jsx: ts.JsxEmit.ReactJSX,
    skipLibCheck: true,
    noEmit: true,
    types: [],
  });
  const checker = program.getTypeChecker();
  const source = program.getSourceFile(declarationFile);
  const symbol = source && checker.getSymbolAtLocation(source);
  if (!symbol) throw new Error(`${declarationFile} is missing or is not a module`);
  const values: string[] = [];
  const types: string[] = [];
  for (const exported of checker.getExportsOfModule(symbol)) {
    const target = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
    (target.flags & ts.SymbolFlags.Value ? values : types).push(exported.name);
  }
  return { values: values.sort(), types: types.sort() };
}
