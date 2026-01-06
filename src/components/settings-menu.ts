import { El } from "$src/components/element";
import { loadSettings, saveSettings } from "$src/utilities/storage";

class SettingsMenuComponent {
    private isOpen: boolean = false;
    private panel: HTMLElement | null = null;
    private settings = loadSettings();

    create() {
        const hamburger = El.create({ type: "button", classes: "hamburger-btn", text: "⚙" });
        hamburger.onclick = () => this.togglePanel();

        this.panel = El.create({ type: "div", classes: "settings-panel" });
        this.panel.style.display = "none";

        // Accent Color Picker
        const accentGroup = El.create({ type: "div", classes: "setting-group" });
        const accentLabel = El.create({ type: "label", text: "Accent Color" });
        const accentPicker = El.create({ type: "input", classes: "color-picker" }) as HTMLInputElement;
        accentPicker.type = "color";
        accentPicker.value = this.settings.accentColor;

        accentPicker.oninput = () => {
            document.documentElement.style.setProperty("--hand-color", accentPicker.value);
            saveSettings({ accentColor: accentPicker.value });
        };

        El.append(accentGroup, accentLabel);
        El.append(accentGroup, accentPicker);
        El.append(this.panel, accentGroup);

        // Background Color Picker
        const bgGroup = El.create({ type: "div", classes: "setting-group" });
        const bgLabel = El.create({ type: "label", text: "Primary Color" });
        const bgPicker = El.create({ type: "input", classes: "color-picker" }) as HTMLInputElement;
        bgPicker.type = "color";
        bgPicker.value = this.settings.bgColor;

        bgPicker.oninput = () => {
            document.body.style.backgroundColor = bgPicker.value;
            saveSettings({ bgColor: bgPicker.value });
        };

        El.append(bgGroup, bgLabel);
        El.append(bgGroup, bgPicker);
        El.append(this.panel, bgGroup);

        const container = El.create({ type: "div", classes: "settings-menu" });
        El.append(container, hamburger);
        El.append(container, this.panel);

        return container;
    }

    private togglePanel() {
        this.isOpen = !this.isOpen;
        if (this.panel) {
            this.panel.style.display = this.isOpen ? "flex" : "none";
        }
    }
}

export const SettingsMenu = new SettingsMenuComponent();
