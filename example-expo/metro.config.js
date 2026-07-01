// Metro configuration for using the local `@zearaez/devtool` workspace inside
// this Yarn monorepo. Based on Expo's "Work with monorepos" guide.
// https://docs.expo.dev/guides/monorepos/
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
// The repo root is one level up (example-expo/ lives at the repo root).
const monorepoRoot = path.resolve(projectRoot, '..');

const config = getDefaultConfig(projectRoot);

// 1. Watch the whole monorepo so changes to the local package are picked up.
config.watchFolders = [monorepoRoot, ...(config.watchFolders ?? [])];

// 2. Resolve modules from this app FIRST, then from the monorepo root.
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(monorepoRoot, 'node_modules'),
];

// 3. Required for this repo: the monorepo root carries the library's own dev
//    copies of react / react-native (a different, newer version than this
//    Expo SDK uses). Disabling the default upward lookup forces every package —
//    including `@zearaez/devtool`, which physically lives at the root — to
//    resolve react/react-native from THIS app's node_modules, avoiding a
//    duplicate-React "invalid hook call" crash. `expo-doctor` flags this
//    override, but it is deliberate here.
config.resolver.disableHierarchicalLookup = true;

module.exports = config;
