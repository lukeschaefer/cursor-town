import type { Room } from "colyseus.js";
import type { GongState } from "@cursor-town/shared/schema";

const MessageType = {
  Gong: "gong",
} as const;

export class GongService {
  private button: HTMLButtonElement;
  private room: Room;
  private wasGonging = false;

  constructor(button: HTMLButtonElement, room: Room) {
    this.button = button;
    this.room = room;

    this.button.addEventListener("click", () => this.onGongClick());
  }

  private onGongClick() {
    if (this.button.disabled) return;
    this.room.send(MessageType.Gong);
  }

  update(gongState: GongState) {
    this.button.disabled = !gongState.isReady;

    if (gongState.isGonging && !this.wasGonging) {
      this.triggerShakeAnimation();
    }

    this.wasGonging = gongState.isGonging;
  }

  private triggerShakeAnimation() {
    this.button.classList.remove("shaking");
    void this.button.offsetWidth;
    this.button.classList.add("shaking");
  }
}
