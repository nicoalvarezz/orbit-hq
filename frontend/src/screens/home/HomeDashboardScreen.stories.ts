import type { Meta, StoryObj } from "@storybook/svelte-vite";
import HomeDashboardScreen from "./HomeDashboardScreen.svelte";
import { homeDashboardFixture } from "../../preview/fixtures";

const meta = {
  title: "Screens/01 Home dashboard",
  component: HomeDashboardScreen,
  parameters: { layout: "fullscreen" },
  args: { model: homeDashboardFixture, theme: "dark" }
} satisfies Meta<typeof HomeDashboardScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Reference: Story = {};
export const LightCompatibility: Story = { args: { theme: "light" } };
