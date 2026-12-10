import { cs } from "@backtickjs/core";

// The Backtick app's links, at the Backtick app's scheme.
export const backtickURL = cs`(path: string) => "backtick://" + path`;
