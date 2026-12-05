import type { Meta, StoryObj } from "@storybook/svelte-vite";
import ComponentStates from "./ComponentStates.svelte";

const meta = {
  title: "Interaction patterns/Component states",
  component: ComponentStates,
  parameters: { layout: "fullscreen" }
} satisfies Meta<typeof ComponentStates>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllStates: Story = {};
