// unavailable-module: an import neither side provides, where it is in the
// file. An import in the `prelude` the phone doesn't provide would save and
// fail on the phone; a server import outside the server's packages wouldn't
// bundle. Type-only imports are erased, so any is fine.
import type ts from "typescript";
import { phoneModules, serverModules } from "../modules.ts";
import { importsOf } from "./imports.ts";

export function unavailableModule(
  ts: typeof import("typescript"),
  source: ts.SourceFile,
): string[] {
  return importsOf(ts, source).flatMap(({ statement, client, errorAt }) => {
    const specifier = statement.moduleSpecifier.text;
    if ((client ? phoneModules : serverModules).includes(specifier)) {
      return [];
    }
    const at = errorAt(statement.moduleSpecifier);
    return [
      client
        ? `${at} The phone doesn't provide "${specifier}". Use one it does: ${phoneModules.join(", ")}.`
        : `${at} The server doesn't have "${specifier}": it has ${serverModules.join(", ")}. A module the phone provides is imported in the file's \`prelude\`.`,
    ];
  });
}
