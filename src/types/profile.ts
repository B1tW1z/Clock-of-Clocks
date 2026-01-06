export interface PomodoroSettings {
    work: number;
    shortBreak: number;
    longBreak: number;
}

export interface PomoProfile {
    id: string;
    name: string;
    settings: PomodoroSettings;
}

export const PROFILES: PomoProfile[] = [
    {
        id: "standard",
        name: "Standard (25/5)",
        settings: { work: 25, shortBreak: 5, longBreak: 15 }
    },
    {
        id: "long",
        name: "Long Focus (50/10)",
        settings: { work: 50, shortBreak: 10, longBreak: 30 }
    },
    {
        id: "quick",
        name: "Quick (15/3)",
        settings: { work: 15, shortBreak: 3, longBreak: 10 }
    },
    {
        id: "custom",
        name: "Custom",
        settings: { work: 25, shortBreak: 5, longBreak: 15 } // Defaults for custom
    }
];
