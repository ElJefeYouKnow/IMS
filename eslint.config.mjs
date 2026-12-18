import js from "@eslint/js";
import ts from "typescript-eslint";
export default [
  {
    files: [
      "server.js",
      "js/**/*.js",
      "scripts/*.js",
      "src/**/*.js",
      "capabilities/**/*.js",
    ],
    rules: {
      "no-dupe-args": "error",
      "no-unreachable": "error",
      "no-unsafe-finally": "error",
      "valid-typeof": "error",
    },
  },
  ...ts.config({
    files: ["**/*.{ts,mts}"],
    extends: [js.configs.recommended, ...ts.configs.recommended],
  }),
];
