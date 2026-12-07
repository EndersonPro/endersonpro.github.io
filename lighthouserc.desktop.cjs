// LHCI_DIST_DIR lets a long audit run on a copy of the build while dist/ is rebuilt.
const { lighthouseConfig } = require("./scripts/lighthouse.cjs");

module.exports = lighthouseConfig({ preset: "desktop", distDir: process.env.LHCI_DIST_DIR });
