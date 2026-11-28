import { setIcon } from "obsidian";

export function obsidianIcon(node: HTMLElement, name: string) {
  setIcon(node, name);
  return {
    update(nextName: string) {
      if (nextName !== name) {
        name = nextName;
        setIcon(node, name);
      }
    }
  };
}
