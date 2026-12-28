const { getDefaultConfig } = require('expo/metro-config');
const { withNativewind } = require('nativewind/metro');

const config = withNativewind(getDefaultConfig(__dirname));

/**
 * react-native-css 3.1.0-rc.0 swaps every `react-native` import for its own copy,
 * which lacks `AssetRegistry` (new in React Native 0.88). expo-asset needs it to
 * load fonts and images, so it gets the real module. Remove once the copy has it.
 */
const styledResolve = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'react-native' && /[\\/]node_modules[\\/]expo-asset[\\/]/.test(context.originModulePath)) {
    return context.resolveRequest(context, moduleName, platform);
  }
  return (styledResolve ?? context.resolveRequest)(context, moduleName, platform);
};

module.exports = config;
