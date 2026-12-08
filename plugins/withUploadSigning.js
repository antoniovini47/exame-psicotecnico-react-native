const { withAppBuildGradle } = require('expo/config-plugins');

const PROPS = `def uploadProps = new Properties()
def uploadPropsFile = file("\${System.getProperty('user.home')}/.secrets/keystores/rotech-upload.properties")
if (uploadPropsFile.exists()) uploadPropsFile.withInputStream { uploadProps.load(it) }
`;

const UPLOAD = `        upload {
            storeFile uploadProps['storeFile'] ? file(uploadProps['storeFile']) : null
            storePassword uploadProps['storePassword']
            keyAlias uploadProps['keyAlias']
            keyPassword uploadProps['keyPassword']
        }
`;

module.exports = function withUploadSigning(config) {
  return withAppBuildGradle(config, (cfg) => {
    let src = cfg.modResults.contents;
    if (src.includes('rotech-upload.properties')) return cfg;
    src = src.replace(/\nandroid \{/, `\n${PROPS}\nandroid {`);
    src = src.replace(/signingConfigs \{\n/, `signingConfigs {\n${UPLOAD}`);
    src = src.replace(/(release \{[\s\S]*?)signingConfig signingConfigs\.debug/, '$1signingConfig signingConfigs.upload');
    cfg.modResults.contents = src;
    return cfg;
  });
};
