const path = require('node:path');
const { getDefaultConfig } = require('expo/metro-config');

const projectRoot = __dirname;
const repoRoot = path.resolve(projectRoot, '..');

const config = getDefaultConfig(projectRoot);

// Allow importing the shared demo data (../data.json, ../mysp-demo-app/src) without copying it.
config.watchFolders = [repoRoot];
config.resolver.nodeModulesPaths = [path.resolve(projectRoot, 'node_modules')];
config.resolver.blockList = [
  new RegExp(`^${path.resolve(repoRoot, 'node_modules').replace(/[/\\]/g, '[/\\\\]')}[/\\\\].*`),
  new RegExp(`^${path.resolve(repoRoot, 'mysp-demo-app', 'node_modules').replace(/[/\\]/g, '[/\\\\]')}[/\\\\].*`),
];

module.exports = config;
