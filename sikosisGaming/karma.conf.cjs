// Configura Jasmine/Karma y la medición de cobertura del frontend.
module.exports = (config) => {
  config.set({
    frameworks: ["jasmine"],
    files: [{ pattern: "jasmine-build/unit-tests.iife.js", watched: false }],
    reporters: ["progress", "coverage"],
    coverageReporter: {
      dir: "coverage",
      reporters: [
        { type: "html", subdir: "html" },
        { type: "lcovonly", subdir: ".", file: "lcov.info" },
        { type: "text-summary" },
      ],
    },
    browsers: ["ChromeHeadless"],
    singleRun: true,
    browserNoActivityTimeout: 60000,
    captureTimeout: 60000,
  });
};
