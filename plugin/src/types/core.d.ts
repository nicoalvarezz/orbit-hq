declare module "@core" {
  export class NoteInput {
    constructor(
      path: string,
      basename: string,
      modified: number,
      frontmatterJson: string,
      content: string,
      relationshipsJson?: string
    );
  }
  export class ConfigInput {
    constructor(
      dailyFolder: string,
      projectFolder: string,
      taskFile: string,
      inboxFolders: string[],
      excludedFolders: string[],
      agentLogFolders: string[],
      overdueWeight: number,
      dueTodayWeight: number,
      inboxWeight: number
    );
  }
  export class OrbitDashboard {
    constructor(config: ConfigInput, today: string);
    replaceNotes(notes: NoteInput[]): void;
    upsertNote(note: NoteInput): void;
    removeNote(path: string): void;
    updateConfig(config: ConfigInput): void;
    updateDate(value: string): void;
    subscribe(callback: (json: string) => void): number;
    unsubscribe(id: number): void;
    close(): void;
  }
}
