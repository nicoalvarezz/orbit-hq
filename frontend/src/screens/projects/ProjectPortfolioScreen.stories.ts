import type { Meta, StoryObj } from "@storybook/svelte-vite";
import ProjectPortfolioScreen from "./ProjectPortfolioScreen.svelte";
import { projectPortfolioFixture } from "../../preview/fixtures";

const meta = {
  title: "Screens/02 Project portfolio",
  component: ProjectPortfolioScreen,
  parameters: { layout: "fullscreen" },
  args: { model: projectPortfolioFixture, theme: "dark" }
} satisfies Meta<typeof ProjectPortfolioScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Reference: Story = {};
export const LightCompatibility: Story = { args: { theme: "light" } };
