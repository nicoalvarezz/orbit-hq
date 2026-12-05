import type { Preview } from "@storybook/svelte-vite";
import "@fontsource-variable/inter";
import "../frontend/src/lib/orbit-ui/styles/index.css";

const preview: Preview = {
  parameters: {
    a11y: {
      test: "error"
    },
    controls: {
      expanded: true
    },
    backgrounds: {
      default: "orbit",
      values: [
        { name: "orbit", value: "#181c23" },
        { name: "light", value: "#f5f6f8" }
      ]
    }
  }
};

export default preview;
