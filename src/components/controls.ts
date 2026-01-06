import { El } from "$src/components/element";
import { Mode } from "$src/types/mode";

interface PomodoroSettings {
    work: number;
    shortBreak: number;
    longBreak: number;
}

interface ControlCallbacks {
    onModeChange: (mode: Mode) => void;
    onToggle: () => void;
    onReset: () => void;
    onSetTimer: (minutes: number) => void;
    onUpdatePomodoroSettings: (settings: PomodoroSettings) => void;
}

// Predefined Profiles (times in minutes)
const PROFILES = {
    work: { name: "Work (1hr)", settings: { work: 60, shortBreak: 10, longBreak: 20 } },
    study: { name: "Study (2hr)", settings: { work: 120, shortBreak: 15, longBreak: 30 } },
};

class ControlsComponent {
    private callbacks: ControlCallbacks | null = null;
    private isPlaying: boolean = false;

    private toggleBtn: HTMLElement | null = null;
    private modeBtns: Record<Mode, HTMLElement> | null = null;
    private actionContainer: HTMLElement | null = null;
    private timerContainer: HTMLElement | null = null;
    private pomoContainer: HTMLElement | null = null;

    create(callbacks: ControlCallbacks) {
        this.callbacks = callbacks;

        // Mode Switcher
        const modeContainer = El.create({ type: "div", classes: "mode-controls" });
        this.modeBtns = {
            [Mode.CLOCK]: this.createModeBtn("Clock", Mode.CLOCK),
            [Mode.TIMER]: this.createModeBtn("Timer", Mode.TIMER),
            [Mode.POMODORO]: this.createModeBtn("Pomodoro", Mode.POMODORO),
        };
        El.append(modeContainer, this.modeBtns[Mode.CLOCK]);
        El.append(modeContainer, this.modeBtns[Mode.TIMER]);
        El.append(modeContainer, this.modeBtns[Mode.POMODORO]);

        // Action Controls (Start/Reset)
        this.actionContainer = El.create({ type: "div", classes: "action-controls" });
        this.toggleBtn = El.create({ type: "button", classes: "btn toggle-btn", text: "Start" });
        this.toggleBtn.onclick = () => {
            this.callbacks?.onToggle();
            this.updateToggleText(!this.isPlaying);
        };

        const resetBtn = El.create({ type: "button", classes: "btn reset-btn", text: "↺" });
        resetBtn.onclick = () => this.callbacks?.onReset();

        El.append(this.actionContainer, this.toggleBtn);
        El.append(this.actionContainer, resetBtn);

        // Timer Input
        this.timerContainer = El.create({ type: "div", classes: "timer-input-container" });
        const timerInput = El.create({ type: "input", classes: "time-input", data: { type: "number", min: 1, value: 5 } }) as HTMLInputElement;
        const setTimerBtn = El.create({ type: "button", classes: "btn time-btn", text: "Set" });

        setTimerBtn.onclick = () => {
            const val = parseInt(timerInput.value);
            if (!isNaN(val) && val > 0) this.callbacks?.onSetTimer(val);
        };

        El.append(this.timerContainer, timerInput);
        El.append(this.timerContainer, El.create({ type: "span", text: "min" }));
        El.append(this.timerContainer, setTimerBtn);

        // Pomodoro Profile Buttons
        this.pomoContainer = El.create({ type: "div", classes: "pomodoro-profiles" });

        const workBtn = El.create({ type: "button", classes: "btn profile-btn", text: PROFILES.work.name });
        workBtn.onclick = () => {
            this.callbacks?.onUpdatePomodoroSettings(PROFILES.work.settings);
        };

        const studyBtn = El.create({ type: "button", classes: "btn profile-btn", text: PROFILES.study.name });
        studyBtn.onclick = () => {
            this.callbacks?.onUpdatePomodoroSettings(PROFILES.study.settings);
        };

        const customBtn = El.create({ type: "button", classes: "btn profile-btn custom-btn", text: "Custom" });
        customBtn.onclick = () => this.openCustomPopup();

        El.append(this.pomoContainer, workBtn);
        El.append(this.pomoContainer, studyBtn);
        El.append(this.pomoContainer, customBtn);

        // Main Container
        const container = El.create({
            type: "div",
            classes: "controls",
            children: [this.actionContainer, this.timerContainer, this.pomoContainer, modeContainer]
        });

        this.updateMode(Mode.CLOCK);
        return container;
    }

    private createModeBtn(text: string, mode: Mode) {
        const btn = El.create({ type: "button", classes: "btn mode-btn", text });
        btn.onclick = () => {
            this.callbacks?.onModeChange(mode);
            this.updateMode(mode);
        };
        return btn;
    }

    private openCustomPopup() {
        const overlay = El.create({ type: "div", classes: "modal-overlay" });
        const modal = El.create({ type: "div", classes: "modal" });

        const title = El.create({ type: "h3", classes: "modal-title", text: "Custom Pomodoro" });
        El.append(modal, title);

        // Create Time Group (H:M:S)
        const createTimeGroup = (label: string, defaultMins: number) => {
            const container = El.create({ type: "div", classes: "time-group" });
            const lbl = El.create({ type: "label", text: label });

            const inputRow = El.create({ type: "div", classes: "time-row" });
            const hrs = El.create({ type: "input", classes: "time-input mini", data: { type: "number", min: 0, value: Math.floor(defaultMins / 60) } }) as HTMLInputElement;
            const mins = El.create({ type: "input", classes: "time-input mini", data: { type: "number", min: 0, max: 59, value: defaultMins % 60 } }) as HTMLInputElement;
            const secs = El.create({ type: "input", classes: "time-input mini", data: { type: "number", min: 0, max: 59, value: 0 } }) as HTMLInputElement;

            El.append(inputRow, hrs);
            El.append(inputRow, El.create({ type: "span", text: "h" }));
            El.append(inputRow, mins);
            El.append(inputRow, El.create({ type: "span", text: "m" }));
            El.append(inputRow, secs);
            El.append(inputRow, El.create({ type: "span", text: "s" }));

            El.append(container, lbl);
            El.append(container, inputRow);

            return {
                container, hrs, mins, secs, getTotalMins: () => {
                    return (parseInt(hrs.value) || 0) * 60 + (parseInt(mins.value) || 0) + (parseInt(secs.value) || 0) / 60;
                }
            };
        };

        const workInp = createTimeGroup("Work Duration", 25);
        const shortInp = createTimeGroup("Short Break", 5);
        const longInp = createTimeGroup("Long Break", 15);

        El.append(modal, workInp.container);
        El.append(modal, shortInp.container);
        El.append(modal, longInp.container);

        // Buttons
        const btnContainer = El.create({ type: "div", classes: "modal-buttons" });
        const applyBtn = El.create({ type: "button", classes: "btn", text: "Apply" });
        const cancelBtn = El.create({ type: "button", classes: "btn cancel-btn", text: "Cancel" });

        applyBtn.onclick = () => {
            this.callbacks?.onUpdatePomodoroSettings({
                work: workInp.getTotalMins(),
                shortBreak: shortInp.getTotalMins(),
                longBreak: longInp.getTotalMins()
            });
            overlay.remove();
        };

        cancelBtn.onclick = () => overlay.remove();

        El.append(btnContainer, cancelBtn);
        El.append(btnContainer, applyBtn);
        El.append(modal, btnContainer);
        El.append(overlay, modal);

        document.body.appendChild(overlay);
    }

    updateMode(mode: Mode) {
        if (this.modeBtns) {
            Object.values(this.modeBtns).forEach(b => b.classList.remove("active"));
            this.modeBtns[mode].classList.add("active");
        }

        if (this.actionContainer) this.actionContainer.style.display = mode === Mode.CLOCK ? "none" : "flex";
        if (this.timerContainer) this.timerContainer.style.display = mode === Mode.TIMER ? "flex" : "none";
        if (this.pomoContainer) this.pomoContainer.style.display = mode === Mode.POMODORO ? "flex" : "none";
    }

    updateToggleText(isPlaying: boolean) {
        this.isPlaying = isPlaying;
        if (this.toggleBtn) this.toggleBtn.textContent = isPlaying ? "Pause" : "Start";
    }
}

export const Controls = new ControlsComponent();
