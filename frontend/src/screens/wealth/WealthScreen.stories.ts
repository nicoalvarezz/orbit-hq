import type { Meta, StoryObj } from "@storybook/svelte-vite";
import WealthScreen from "./WealthScreen.svelte";
import { emptyWealthFixture, liveWealthFixture } from "../../preview/liveWealthFixture";

const meta = {
  title: "Screens/Production wealth",
  component: WealthScreen,
  parameters: { layout: "fullscreen" },
  args: { analytics: liveWealthFixture, theme: "dark" }
} satisfies Meta<typeof WealthScreen>;

export default meta;
type Story = StoryObj<typeof meta>;
export const RecordedValues: Story = {};
export const NoRecordedValues: Story = { args: { analytics: emptyWealthFixture } };
