const path = require('path');
const pkg = require('../package.json');

module.exports = {
  project: {
    ios: {
      automaticPodsInstallation: true,
    },
  },
  // `@zearaez/devtool` is a JS-only package (no native code), so it needs no
  // autolinking. We keep the root reference so the CLI resolves the local
  // workspace copy during development.
  dependencies: {
    [pkg.name]: {
      root: path.join(__dirname, '..'),
    },
  },
};
