import { Clock } from "$src/components/clock";
import { El } from "$src/components/element";
import { Controls } from "$src/components/controls";
import { SettingsMenu } from "$src/components/settings-menu";
import { SessionCounter } from "$src/components/session-counter";
import { loadSettings, saveSettings } from "$src/utilities/storage";
import { equal, now } from "$src/utilities/time";
import { secondsToTime } from "$src/utilities/format";
import { Mode, PomodoroStatus } from "$src/types/mode";
import type { Time } from "$src/types/time";

class App {
  time: Time = now();
  mode: Mode = Mode.CLOCK;

  // Timer State
  timerDuration: number = 5 * 60; // Default 5m
  timerRemaining: number = 5 * 60;
  isPlaying: boolean = false;

  // Pomodoro State
  pomodoroStatus: PomodoroStatus = PomodoroStatus.WORK;
  pomodoroCount: number = 0;
  pomodoroSettings = {
    work: 25,
    shortBreak: 5,
    longBreak: 15
  };

  constructor() {
    const saved = loadSettings();
    this.pomodoroSettings = saved.pomodoroSettings;
    this.pomodoroCount = saved.pomodoroCount;

    // Apply saved colors
    if (saved.accentColor) document.documentElement.style.setProperty("--hand-color", saved.accentColor);
    if (saved.bgColor) document.body.style.backgroundColor = saved.bgColor;
  }


  lastTickTimestamp: number = Date.now();

  init() {
    const appContainer = document.getElementById("app");
    if (appContainer) appContainer.innerHTML = "";

    const clockEl = Clock.create();
    El.append("app", clockEl);

    const controlsEl = Controls.create({
      onModeChange: (m) => this.setMode(m),
      onToggle: () => this.toggle(),
      onReset: () => this.reset(),
      onSetTimer: (m) => this.setTimer(m),
      onUpdatePomodoroSettings: (s) => this.updatePomodoroSettings(s)
    });
    El.append("app", controlsEl);

    // Session Counter (top-left)
    const counterEl = SessionCounter.create(this.pomodoroCount);
    document.body.appendChild(counterEl);

    // Settings Menu (hamburger)
    document.body.appendChild(SettingsMenu.create());

    this.tick();
  }

  setMode(mode: Mode) {
    this.mode = mode;
    this.isPlaying = false;
    Controls.updateToggleText(false);

    if (mode === Mode.POMODORO) {
      this.resetPomodoro();
    } else if (mode === Mode.TIMER) {
      // Keep existing timer state or reset? Let's keep it unless 0
      if (this.timerRemaining <= 0) this.reset();
    }

    this.updateClock();
  }

  toggle() {
    this.isPlaying = !this.isPlaying;
    Controls.updateToggleText(this.isPlaying);
    this.lastTickTimestamp = Date.now();
  }

  reset() {
    this.isPlaying = false;
    Controls.updateToggleText(false);

    if (this.mode === Mode.TIMER) {
      this.timerRemaining = this.timerDuration;
    } else if (this.mode === Mode.POMODORO) {
      this.resetPomodoro();
    }

    this.updateClock();
  }

  setTimer(minutes: number) {
    if (this.mode === Mode.TIMER) {
      this.timerDuration = minutes * 60;
      this.timerRemaining = this.timerDuration;
      this.updateClock();
    }
  }

  updatePomodoroSettings(settings: { work: number; shortBreak: number; longBreak: number }) {
    this.pomodoroSettings = settings;
    if (this.mode === Mode.POMODORO) {
      this.resetPomodoro();
      this.updateClock(); // Immediately reflect change
    }
  }


  resetPomodoro() {
    this.pomodoroStatus = PomodoroStatus.WORK;
    this.timerRemaining = this.pomodoroSettings.work * 60;
    this.pomodoroCount = 0;
  }

  nextPomodoroState() {
    this.isPlaying = false;
    Controls.updateToggleText(false);

    if (this.pomodoroStatus === PomodoroStatus.WORK) {
      this.pomodoroCount++;
      SessionCounter.update(this.pomodoroCount);
      saveSettings({ pomodoroCount: this.pomodoroCount });

      if (this.pomodoroCount % 4 === 0) {
        this.pomodoroStatus = PomodoroStatus.LONG_BREAK;
        this.timerRemaining = this.pomodoroSettings.longBreak * 60;
      } else {
        this.pomodoroStatus = PomodoroStatus.SHORT_BREAK;
        this.timerRemaining = this.pomodoroSettings.shortBreak * 60;
      }
    } else {
      this.pomodoroStatus = PomodoroStatus.WORK;
      this.timerRemaining = this.pomodoroSettings.work * 60;
    }
    // Auto-update clock to show new time
    this.updateClock();
  }

  interval() {
    if (this.mode === Mode.CLOCK) {
      const time = now();
      if (!equal(time, this.time)) {
        this.time = Clock.tick(time);
      }
    } else {
      // Handle Timer / Pomodoro
      if (this.isPlaying) {
        const current = Date.now();
        const delta = current - this.lastTickTimestamp;

        if (delta >= 1000) {
          const secondsPassed = Math.floor(delta / 1000);
          this.timerRemaining -= secondsPassed;
          this.lastTickTimestamp += secondsPassed * 1000;

          if (this.timerRemaining <= 0) {
            this.timerRemaining = 0;
            if (this.mode === Mode.POMODORO) {
              this.nextPomodoroState();
              // Logic above turns isPlaying false.
            } else {
              this.isPlaying = false;
              Controls.updateToggleText(false);
            }
          }
          this.updateClock();
        }
      }
    }
  }

  updateClock() {
    if (this.mode === Mode.CLOCK) {
      Clock.tick(now());
    } else {
      Clock.tick(secondsToTime(this.timerRemaining));
    }
  }

  tick() {
    this.updateClock();
    setInterval(() => this.interval(), 100);
  }
}

export const app = new App();