import type { Meta, StoryObj } from "@storybook/svelte-vite";
import ReferenceScreen from "./ReferenceScreen.svelte";
import { referenceScreens } from "../preview/referenceScreens";

const meta = {
  title: "Screens/Reference screens",
  component: ReferenceScreen,
  parameters: { layout: "fullscreen" },
  args: { model: referenceScreens["project-details"], theme: "dark" }
} satisfies Meta<typeof ReferenceScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ProjectDetails: Story = {};
export const EngineeringHQ: Story = { args: { model: referenceScreens["engineering-hq"] } };
export const KnowledgeLibrary: Story = { args: { model: referenceScreens["knowledge-library"] } };
export const LearningStudio: Story = { args: { model: referenceScreens["learning-studio"] } };
export const FitnessLab: Story = { args: { model: referenceScreens["fitness-lab"] } };
export const WealthHQ: Story = { args: { model: referenceScreens["wealth-hq"] } };
export const WealthWithFilters: Story = { args: { model: referenceScreens["wealth-hq"], wealthControls: true } };
export const HouseholdHQ: Story = { args: { model: referenceScreens["household-hq"] } };
export const LifeHQ: Story = { args: { model: referenceScreens["life-hq"] } };
export const AgentOperations: Story = { args: { model: referenceScreens["agent-operations"] } };
