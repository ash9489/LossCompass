const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Configure Metro to use a different port to avoid conflicts
config.server = {
  port: 19000,
};

module.exports = config;