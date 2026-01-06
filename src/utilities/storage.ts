const STORAGE_KEY = "clock-of-clocks-settings";

interface StoredSettings {
    pomodoroSettings: { work: number; shortBreak: number; longBreak: number };
    pomodoroCount: number;
    accentColor: string;
    bgColor: string;
}

const defaults: StoredSettings = {
    pomodoroSettings: { work: 25, shortBreak: 5, longBreak: 15 },
    pomodoroCount: 0,
    accentColor: "#c4f84b",
    bgColor: "#000000"
};

export function loadSettings(): StoredSettings {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        if (data) return { ...defaults, ...JSON.parse(data) };
    } catch { /* ignore */ }
    return defaults;
}

export function saveSettings(partial: Partial<StoredSettings>) {
    try {
        const current = loadSettings();
        const updated = { ...current, ...partial };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch { /* ignore */ }
}
