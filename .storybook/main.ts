import type { StorybookConfig } from "@storybook/svelte-vite";

const config: StorybookConfig = {
  stories: ["../frontend/src/**/*.stories.@(ts|svelte)"],
  addons: ["@storybook/addon-a11y"],
  framework: {
    name: "@storybook/svelte-vite",
    options: {}
  },
  async viteFinal(config) {
    // The plugin bundle copies Obsidian's manifest into dist/. Storybook
    // must not run that closeBundle hook when building its own preview.
    config.plugins = config.plugins?.filter((plugin) => !plugin || typeof plugin !== "object" || !("name" in plugin) || plugin.name !== "orbit-manifest");
    return config;
  }
};

export default config;
