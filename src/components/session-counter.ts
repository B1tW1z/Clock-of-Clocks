import { El } from "$src/components/element";

class SessionCounterComponent {
    private countEl: HTMLElement | null = null;

    create(initialCount: number = 0) {
        const container = El.create({ type: "div", classes: "session-counter" });

        const label = El.create({ type: "span", classes: "session-label", text: "Sessions" });
        this.countEl = El.create({ type: "span", classes: "session-count", text: String(initialCount) });

        El.append(container, this.countEl);
        El.append(container, label);

        return container;
    }

    update(count: number) {
        if (this.countEl) this.countEl.textContent = String(count);
    }
}

export const SessionCounter = new SessionCounterComponent();
