const { AndroidConfig, withAndroidManifest } = require('expo/config-plugins');

module.exports = function withoutFcmAutoInit(config) {
  return withAndroidManifest(config, (cfg) => {
    const app = AndroidConfig.Manifest.getMainApplicationOrThrow(cfg.modResults);
    AndroidConfig.Manifest.addMetaDataItemToMainApplication(app, 'firebase_messaging_auto_init_enabled', 'false');
    return cfg;
  });
};
