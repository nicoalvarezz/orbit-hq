import type { Meta, StoryObj } from "@storybook/svelte-vite";
import HomeDashboardScreen from "./HomeDashboardScreen.svelte";
import { homeModel } from "../productionModels";
import { emptyDashboardFixture, liveDashboardFixture } from "../../preview/liveDashboardFixture";

const meta = {
  title: "Screens/Production home",
  component: HomeDashboardScreen,
  parameters: { layout: "fullscreen" },
  args: { model: homeModel(liveDashboardFixture), theme: "dark", readOnly: true }
} satisfies Meta<typeof HomeDashboardScreen>;
export default meta;
type Story = StoryObj<typeof meta>;
export const RecordedValues: Story = {};
export const EmptyVault: Story = { args: { model: homeModel(emptyDashboardFixture) } };
