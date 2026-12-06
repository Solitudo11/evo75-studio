import {useSyncExternalStore} from 'react';
import {isTauri} from 'src/shims/tauri-hid';

/**
 * Desktop-only registry of keyboards the user has connected before.
 *
 * The identity is the USB serial number when available. Some keyboards do not
 * expose one; in that case the product name is used as a best effort. That is
 * stable for a single board but cannot distinguish two identical boards.
 */
export type DeviceLike = {
  vendorId: number;
  productId: number;
  productName: string;
  serialNumber?: string;
};

export type DeviceRecord = {
  id: string;
  vendorId: number;
  productId: number;
  productName: string;
  serialNumber?: string;
  customName: string;
  named: boolean;
  createdAt: number;
  lastConnectedAt: number;
};

export type DeviceRegistryState = {
  devices: DeviceRecord[];
  lastDeviceId: string | null;
};

const STORAGE_KEY = 'evo75-studio:device-registry:v1';
const MAX_NAME_LENGTH = 32;

const emptyState: DeviceRegistryState = {devices: [], lastDeviceId: null};

const isRecord = (value: unknown): value is DeviceRecord => {
  if (!value || typeof value !== 'object') return false;
  const record = value as Partial<DeviceRecord>;
  return (
    typeof record.id === 'string' &&
    typeof record.vendorId === 'number' &&
    typeof record.productId === 'number' &&
    typeof record.productName === 'string' &&
    typeof record.customName === 'string' &&
    typeof record.named === 'boolean' &&
    typeof record.lastConnectedAt === 'number'
  );
};

const load = (): DeviceRegistryState => {
  if (typeof localStorage === 'undefined') return emptyState;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState;
    const parsed = JSON.parse(raw) as Partial<DeviceRegistryState>;
    const devices = Array.isArray(parsed.devices)
      ? parsed.devices.filter(isRecord)
      : [];
    const lastDeviceId =
      typeof parsed.lastDeviceId === 'string' &&
      devices.some((device) => device.id === parsed.lastDeviceId)
        ? parsed.lastDeviceId
        : null;
    return {devices, lastDeviceId};
  } catch {
    return emptyState;
  }
};

let state: DeviceRegistryState = load();
const listeners = new Set<() => void>();

const persist = () => {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // A full/unavailable localStorage must not break the configurator.
  }
};

const emit = () => {
  listeners.forEach((listener) => listener());
};

export const subscribeDeviceRegistry = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const getDeviceRegistrySnapshot = () => state;

export const useDeviceRegistry = (): DeviceRegistryState =>
  useSyncExternalStore(
    subscribeDeviceRegistry,
    getDeviceRegistrySnapshot,
    getDeviceRegistrySnapshot,
  );

export const getDeviceFingerprint = (device: DeviceLike): string => {
  const serial = (device.serialNumber || '').trim();
  const vendorId = device.vendorId.toString(16);
  const productId = device.productId.toString(16);
  if (serial) {
    return `${vendorId}:${productId}:sn:${serial}`;
  }
  return `${vendorId}:${productId}:name:${(device.productName || '')
    .trim()
    .toLowerCase()}`;
};

export const findDeviceRecord = (device: DeviceLike): DeviceRecord | undefined =>
  state.devices.find((record) => record.id === getDeviceFingerprint(device));

const cleanName = (name: string | undefined): string => {
  const trimmed = (name || '').trim();
  return trimmed || 'EVO75';
};

export const ensureDeviceRegistered = (device: DeviceLike): DeviceRecord => {
  const id = getDeviceFingerprint(device);
  const existing = state.devices.find((record) => record.id === id);
  const now = Date.now();

  if (existing) {
    const updated = {...existing, lastConnectedAt: now};
    state = {
      ...state,
      devices: state.devices.map((record) =>
        record.id === id ? updated : record,
      ),
      lastDeviceId: id,
    };
    persist();
    emit();
    return updated;
  }

  const record: DeviceRecord = {
    id,
    vendorId: device.vendorId,
    productId: device.productId,
    productName: device.productName || 'EVO75',
    serialNumber: device.serialNumber,
    customName: cleanName(device.productName),
    named: false,
    createdAt: now,
    lastConnectedAt: now,
  };
  state = {devices: [...state.devices, record], lastDeviceId: id};
  persist();
  emit();
  return record;
};

export const setDeviceName = (id: string, name: string): void => {
  const customName = cleanName(name).slice(0, MAX_NAME_LENGTH);
  let changed = false;
  const devices = state.devices.map((record) => {
    if (record.id !== id) return record;
    changed = true;
    return {...record, customName, named: true};
  });
  if (!changed) return;
  state = {...state, devices};
  persist();
  emit();
};

export const forgetDevice = (id: string): void => {
  const devices = state.devices.filter((record) => record.id !== id);
  if (devices.length === state.devices.length) return;
  state = {
    devices,
    lastDeviceId: state.lastDeviceId === id ? null : state.lastDeviceId,
  };
  persist();
  emit();
};

/** The remembered keyboard, only used by the desktop build. */
export const getPreferredDeviceId = (): string | null =>
  isTauri() ? state.lastDeviceId : null;
