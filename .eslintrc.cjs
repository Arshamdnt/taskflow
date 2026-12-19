module.exports = {
  root: true,
  env: { browser: true, es2022: true },
  parserOptions: { ecmaVersion: "latest", sourceType: "module", ecmaFeatures: { jsx: true } },
  extends: ["eslint:recommended", "plugin:react/recommended", "plugin:react-hooks/recommended"],
  settings: { react: { version: "detect" } },
  rules: { "react/prop-types": "off", "react/react-in-jsx-scope": "off" },
  overrides: [{ files: ["**/*.test.*"], env: { node: true }, globals: { describe: true, it: true, expect: true, vi: true, beforeEach: true } }],
};
