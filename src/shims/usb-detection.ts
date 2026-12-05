import {isTauri, tauriHidList} from './tauri-hid';

type USBMonitorEvent = 'remove' | 'change';
export class usbDetect {
  static _listeners: {change: Function[]; remove: Function[]} = {
    change: [],
    remove: [],
  };
  static shouldMonitor = false;
  static hasMonitored = false;
  private static tauriTimer: ReturnType<typeof setInterval> | null = null;
  private static tauriPaths = new Set<string>();

  static startMonitoring() {
    this.shouldMonitor = true;
    if (isTauri()) {
      if (this.tauriTimer) return;
      const tick = async () => {
        if (!this.shouldMonitor) return;
        try {
          const devices = (await tauriHidList()).filter(
            (device) =>
              device.usagePage === 0xff60 && device.usage === 0x61,
          );
          const paths = new Set(devices.map((device) => device.path));
          if (this.tauriPaths.size === 0) {
            this.tauriPaths = paths;
            return;
          }
          paths.forEach((path) => {
            if (!this.tauriPaths.has(path)) {
              this._listeners.change.forEach((fn) => fn({device: {path}}));
            }
          });
          this.tauriPaths.forEach((path) => {
            if (!paths.has(path)) {
              this._listeners.change.forEach((fn) => fn({device: {path}}));
              this._listeners.remove.forEach((fn) => fn({device: {path}}));
            }
          });
          this.tauriPaths = paths;
        } catch (e) {
          // A transient enumeration failure should not tear down the timer.
        }
      };
      this.tauriTimer = setInterval(tick, 2000);
      void tick();
      return;
    }

    if (!this.hasMonitored && navigator.hid) {
      navigator.hid.addEventListener('connect', usbDetect.onConnect);
      navigator.hid.addEventListener('disconnect', usbDetect.onDisconnect);
      this.hasMonitored = true;
    }
  }
  static stopMonitoring() {
    this.shouldMonitor = false;
    if (this.tauriTimer) {
      clearInterval(this.tauriTimer);
      this.tauriTimer = null;
      this.tauriPaths.clear();
    }
  }
  private static onConnect = ({device}: HIDConnectionEvent) => {
    console.log('Detected Connection');
    if (usbDetect.shouldMonitor) {
      usbDetect._listeners.change.forEach((f) => f(device));
    }
  };
  private static onDisconnect = ({device}: HIDConnectionEvent) => {
    console.log('Detected Disconnection');
    if (usbDetect.shouldMonitor) {
      usbDetect._listeners.change.forEach((f) => f(device));
      usbDetect._listeners.remove.forEach((f) => f(device));
    }
  };
  static on(eventName: USBMonitorEvent, cb: () => void) {
    this._listeners[eventName] = [...this._listeners[eventName], cb];
  }
  static off(eventName: USBMonitorEvent, cb: () => void) {
    this._listeners[eventName] = this._listeners[eventName].filter(
      (f) => f !== cb,
    );
  }
}
