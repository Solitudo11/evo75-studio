import {invoke} from '@tauri-apps/api/core';
import {listen} from '@tauri-apps/api/event';

/**
 * Native HID bridge used by the Tauri desktop build.
 *
 * Tauri's WebView2 does not expose WebHID consistently, so the Rust side
 * (`src-tauri/src/hid.rs`) talks to `hidapi` and this module presents the same
 * shape the VIA `node-hid` shim already uses.
 */

export type TauriHidInfo = {
  path: string;
  vendorId: number;
  productId: number;
  productName?: string;
  manufacturer?: string;
  serialNumber?: string;
  usagePage: number;
  usage: number;
  interfaceNumber: number;
};

export const isTauri = (): boolean =>
  typeof window !== 'undefined' &&
  ('__TAURI_INTERNALS__' in window || '__TAURI__' in window);

const VIA_USAGE_PAGE = 0xff60;
const VIA_USAGE = 0x61;

const deviceCache = new Map<string, TauriHIDDevice>();
let inputListenerPromise: Promise<void> | null = null;

const ensureInputListener = async (): Promise<void> => {
  if (!isTauri()) return;
  if (inputListenerPromise) return inputListenerPromise;
  inputListenerPromise = listen<{path: string; data: number[]}>(
    'hid-input',
    (event) => {
      const device = deviceCache.get(event.payload.path);
      if (device) device._handleInput(event.payload.data);
    },
  ).then(() => undefined);
  return inputListenerPromise;
};

export class TauriHIDDevice {
  vendorId: number;
  productId: number;
  productName: string;
  serialNumber?: string;
  manufacturer?: string;
  collections: {usagePage: number; usage: number}[];
  path: string;
  opened = false;
  private inputListeners = new Set<(event: {data: DataView}) => void>();

  constructor(info: TauriHidInfo) {
    this.vendorId = info.vendorId;
    this.productId = info.productId;
    this.productName = info.productName || `HID ${info.vendorId.toString(16)}:${info.productId.toString(16)}`;
    this.serialNumber = info.serialNumber;
    this.manufacturer = info.manufacturer;
    this.collections = [{usagePage: info.usagePage, usage: info.usage}];
    this.path = info.path;
  }

  async open(): Promise<void> {
    if (this.opened) return;
    await ensureInputListener();
    await invoke('hid_open', {path: this.path});
    this.opened = true;
  }

  async close(): Promise<void> {
    if (!this.opened) return;
    try {
      await invoke('hid_close', {path: this.path});
    } finally {
      this.opened = false;
    }
  }

  async sendReport(_reportId: number, data: Uint8Array): Promise<void> {
    if (!this.opened) await this.open();
    await invoke('hid_write', {path: this.path, data: Array.from(data)});
  }

  async forget(): Promise<void> {
    try {
      await invoke('hid_forget', {path: this.path});
    } finally {
      this.opened = false;
    }
  }

  addEventListener(
    type: 'inputreport',
    handler: (event: {data: DataView}) => void,
  ): void {
    if (type === 'inputreport') this.inputListeners.add(handler);
  }

  removeEventListener(
    type: 'inputreport',
    handler: (event: {data: DataView}) => void,
  ): void {
    if (type === 'inputreport') this.inputListeners.delete(handler);
  }

  _handleInput(data: number[]): void {
    const bytes = new Uint8Array(data);
    const event = {data: new DataView(bytes.buffer)};
    this.inputListeners.forEach((listener) => listener(event));
  }
}

const fromInfo = (info: TauriHidInfo): TauriHIDDevice => {
  const cached = deviceCache.get(info.path);
  if (cached) return cached;
  const device = new TauriHIDDevice(info);
  deviceCache.set(info.path, device);
  return device;
};

export const tauriHidList = async (): Promise<TauriHidInfo[]> =>
  isTauri() ? invoke<TauriHidInfo[]>('hid_list') : [];

export const tauriHidDevices = async (): Promise<TauriHIDDevice[]> => {
  const devices = await tauriHidList();
  return devices
    .filter(
      (device) =>
        device.usagePage === VIA_USAGE_PAGE && device.usage === VIA_USAGE,
    )
    .map(fromInfo);
};

/**
 * Desktop equivalent of `navigator.hid.requestDevice`.  There is no browser
 * permission prompt, so a single VIA-compatible device is selected directly.
 *
 * The EVO75 exposes more than one raw-HID interface when both its cable and
 * the 2.4 GHz receiver are plugged in (0x30a9 is the ANSI keyboard, 0x3002 is
 * the receiver's composite interface and has no VIA definition). Pick a PID
 * that actually has an official definition, wired ANSI first.
 */
const EVO75_VID = 0x36b0;
const EVO75_PIDS_IN_ORDER = [0x30a9, 0x311e];

export const tauriHidRequestDevice = async (): Promise<TauriHIDDevice | undefined> => {
  const devices = await tauriHidDevices();
  if (devices.length === 0) return undefined;
  const evo = devices
    .filter(
      (device) =>
        device.vendorId === EVO75_VID &&
        EVO75_PIDS_IN_ORDER.includes(device.productId),
    )
    .sort(
      (a, b) =>
        EVO75_PIDS_IN_ORDER.indexOf(a.productId) -
        EVO75_PIDS_IN_ORDER.indexOf(b.productId),
    );
  if (evo.length > 0) return evo[0];
  const byName = devices.find((device) => /evo\s*75/i.test(device.productName));
  return byName || devices[0];
};
