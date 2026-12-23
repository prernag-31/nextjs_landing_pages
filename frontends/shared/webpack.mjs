import { fileURLToPath } from "node:url";
// Shared source resolves the consuming app's installed dependencies (one React instance).
export function sharedModules(config, appUrl) {
  config.resolve.modules.push(fileURLToPath(new URL("./node_modules", appUrl)));
  return config;
}
