import type { Meta, StoryObj } from "@storybook/svelte-vite";
import ProjectPortfolioScreen from "./ProjectPortfolioScreen.svelte";
import { portfolioModel } from "../productionModels";
import { emptyDashboardFixture, liveDashboardFixture } from "../../preview/liveDashboardFixture";

const meta = {
  title: "Screens/Production projects",
  component: ProjectPortfolioScreen,
  parameters: { layout: "fullscreen" },
  args: { model: portfolioModel(liveDashboardFixture), theme: "dark", readOnly: true }
} satisfies Meta<typeof ProjectPortfolioScreen>;
export default meta;
type Story = StoryObj<typeof meta>;
export const RecordedValues: Story = {};
export const EmptyVault: Story = { args: { model: portfolioModel(emptyDashboardFixture) } };
