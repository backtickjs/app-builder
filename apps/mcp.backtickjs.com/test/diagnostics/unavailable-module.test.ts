import assert from "node:assert/strict";
import { describe, it } from "node:test";
import ts from "typescript";
import { unavailableModule } from "../../src/function/diagnostics/unavailable-module.ts";

// What the check refuses in `code`, as save_app parses it.
function refusals(file: string, code: string): string[] {
  return unavailableModule(
    ts,
    ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true),
  );
}

describe("unavailable-module", () => {
  it("refuse a client import the phone doesn't provide, where it is", async () => {
    const errors = refusals(
      "App.tsx",
      [
        'import { prelude } from "@backtickjs/core";',
        'const cs = prelude`import { WebView } from "react-native-webview";`;',
      ].join("\n"),
    );
    assert.equal(errors.length, 1);
    assert.match(
      errors[0]!,
      /^App\.tsx\(2,44\): error: The phone doesn't provide "react-native-webview"\./,
    );
  });

  it("refuse a server import the server doesn't have, the phone's packages included", async () => {
    const errors = refusals(
      "App.tsx",
      [
        'import { z } from "zod";',
        'import { Platform } from "react-native";',
      ].join("\n"),
    );
    assert.equal(errors.length, 2);
    assert.match(
      errors[1]!,
      /^App\.tsx\(2,26\): error: The server doesn't have "react-native"/,
    );
  });

  it("accept what each side has, subpaths and type-only imports included", async () => {
    const errors = refusals(
      "App.tsx",
      [
        'import { Hono } from "hono";',
        'import { createRender } from "@backtickjs/bundler";',
        'import type { Mesh } from "three";',
        "const cs = prelude`",
        'import { View } from "react-native";',
        'import Swipeable from "react-native-gesture-handler/ReanimatedSwipeable";',
        "`;",
      ].join("\n"),
    );
    assert.deepEqual(errors, []);
  });
});
