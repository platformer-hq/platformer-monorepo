import workspaceConfig from '@workspace/stylelint-config';

export default {
  ...workspaceConfig,
  rules: {
    ...workspaceConfig.rules,
    // The layer defines the mixins and variables these rules point to.
    'declaration-property-value-disallowed-list': null,
    'media-feature-name-disallowed-list': null,
  },
};
