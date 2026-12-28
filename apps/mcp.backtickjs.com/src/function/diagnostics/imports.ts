// What the rules read of an app's file: its imports, and where an error is.
import { parseSourceText } from "@backtickjs/compiler";
import type ts from "typescript";

export type AppImport = {
  statement: ts.ImportDeclaration & { moduleSpecifier: ts.StringLiteral };
  // the phone's, from the file's `prelude`, or the server's
  client: boolean;
  // an error's start at a node of it, as tsc prints it: `App.tsx(2,25): error:`
  errorAt: (node: ts.Node) => string;
};

// The file's imports that aren't erased: not `import type`.
export function importsOf(
  ts: typeof import("typescript"),
  source: ts.SourceFile,
): AppImport[] {
  const read = (file: ts.SourceFile, start: number, client: boolean) =>
    file.statements.flatMap((statement): AppImport[] =>
      isImport(ts, statement)
        ? [
            {
              statement,
              client,
              errorAt: (node) => {
                const { line, character } =
                  source.getLineAndCharacterOfPosition(
                    start + node.getStart(file),
                  );
                return `${source.fileName}(${line + 1},${character + 1}): error:`;
              },
            },
          ]
        : [],
    );
  const { prelude } = parseSourceText(ts, source.fileName, source.text);
  return [
    ...read(source, 0, false),
    ...(prelude ? read(prelude.file, prelude.start, true) : []),
  ];
}

function isImport(
  ts: typeof import("typescript"),
  statement: ts.Statement,
): statement is AppImport["statement"] {
  return (
    ts.isImportDeclaration(statement) &&
    ts.isStringLiteral(statement.moduleSpecifier) &&
    statement.importClause?.phaseModifier !== ts.SyntaxKind.TypeKeyword
  );
}
