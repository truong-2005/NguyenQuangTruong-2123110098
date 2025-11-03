// ESM config cho ESLint v9
export default [
  {
    ignores: ["node_modules", "dist"]
  },
  {
    files: ["**/*.{ts,tsx,js,jsx}"],
    languageOptions: { parserOptions: { ecmaVersion: "latest", sourceType: "module" } },
    rules: { "no-unused-vars": "warn" }
  }
];
module.exports = {
  extends: ["expo", "plugin:@typescript-eslint/recommended", "prettier"],
  parser: "@typescript-eslint/parser",
  parserOptions: {
    ecmaFeatures: { jsx: true },
    ecmaVersion: "latest",
    sourceType: "module",
  },
  plugins: ["@typescript-eslint"],
  rules: {
    "react/react-in-jsx-scope": "off",
  },
};
