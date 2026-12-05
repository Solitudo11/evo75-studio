import deprecatedKeycodes from 'src/utils/key-to-byte/deprecated-keycodes';
import {getByteForCode, getCodeForByte} from 'src/utils/key';
import {getBasicKeyToByte, getSelectedDefinition} from 'src/store/definitionsSlice';
import {getSelectedConnectedDevice} from 'src/store/devicesSlice';
import {getSelectedDefinitionName} from 'src/store/definitionNameSlice';
import {
  getSelectedRawLayers,
  saveRawKeymapToDevice,
} from 'src/store/keymapSlice';
import {
  getExpressions,
  getIsMacroFeatureSupported,
  saveMacros,
} from 'src/store/macrosSlice';
import {
  getCustomCommands,
  getSelectedCustomMenuData,
  updateCustomMenuValue,
} from 'src/store/menusSlice';
import type {AppDispatch, RootState} from 'src/store';

export type MenuValues = Record<string, number[]>;

export type KeyboardProfile = {
  id: string;
  name: string;
  vendorProductId: number;
  definitionName: string;
  layers: string[][];
  macros: string[];
  menuData: MenuValues;
  createdAt: string;
  updatedAt: string;
};

const PROFILE_STORAGE_KEY = 'evo75-studio:profiles:v1';
const ACTIVE_PROFILE_KEY = 'evo75-studio:active-profile:v1';

const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `profile_${Date.now()}_${Math.random().toString(36).slice(2)}`;

export const isKeyboardProfile = (value: any): value is KeyboardProfile =>
  value &&
  typeof value.id === 'string' &&
  typeof value.name === 'string' &&
  typeof value.vendorProductId === 'number' &&
  Array.isArray(value.layers) &&
  Array.isArray(value.macros) &&
  (value.menuData === undefined ||
    (value.menuData !== null && typeof value.menuData === 'object'));

export const loadProfiles = (): KeyboardProfile[] => {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isKeyboardProfile) : [];
  } catch (err) {
    return [];
  }
};

export const saveProfiles = (profiles: KeyboardProfile[]) => {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profiles));
  } catch (err) {
    // localStorage can be unavailable or full; the UI can still work in-memory.
  }
};

export const loadActiveProfileId = (): string | null => {
  try {
    return localStorage.getItem(ACTIVE_PROFILE_KEY);
  } catch (err) {
    return null;
  }
};

export const saveActiveProfileId = (id: string | null) => {
  try {
    if (id) {
      localStorage.setItem(ACTIVE_PROFILE_KEY, id);
    } else {
      localStorage.removeItem(ACTIVE_PROFILE_KEY);
    }
  } catch (err) {
    // ignore
  }
};

const flattenMenuData = (
  menuData: ReturnType<typeof getSelectedCustomMenuData>,
): MenuValues => {
  const flattened: MenuValues = {};
  if (!menuData) {
    return flattened;
  }
  Object.entries(menuData).forEach(([name, values]) => {
    // The firmware-version menu is read-only and cannot be restored.
    if (name === 'id_firmware_version') {
      return;
    }
    if (
      Array.isArray(values) &&
      values.length > 0 &&
      values.every((value) => typeof value === 'number')
    ) {
      flattened[name] = [...(values as number[])];
    }
  });
  return flattened;
};

export const captureProfile = (
  name: string,
  state: RootState,
  existing?: KeyboardProfile,
): KeyboardProfile | null => {
  const definition = getSelectedDefinition(state);
  const rawLayers = getSelectedRawLayers(state);
  if (!definition || !rawLayers || rawLayers.length === 0) {
    return null;
  }
  const {basicKeyToByte, byteToKey} = getBasicKeyToByte(state);
  const layers = rawLayers.map((layer) =>
    layer.keymap.map(
      (keyByte) => getCodeForByte(keyByte, basicKeyToByte, byteToKey) || '',
    ),
  );
  const now = new Date().toISOString();
  return {
    id: existing?.id ?? newId(),
    name,
    vendorProductId: definition.vendorProductId,
    definitionName: getSelectedDefinitionName(state),
    layers,
    macros: getIsMacroFeatureSupported(state) ? [...getExpressions(state)] : [],
    menuData: flattenMenuData(getSelectedCustomMenuData(state)),
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export type ApplyProfileResult = {
  menusApplied: number;
  menusSkipped: string[];
};

export const applyProfile = async (
  dispatch: AppDispatch,
  getState: () => RootState,
  profile: KeyboardProfile,
): Promise<ApplyProfileResult> => {
  const state = getState();
  const definition = getSelectedDefinition(state);
  const device = getSelectedConnectedDevice(state);
  if (!definition) {
    throw new Error('请先选择并连接键盘');
  }
  if (!device) {
    throw new Error('键盘未连接');
  }
  if (profile.vendorProductId !== definition.vendorProductId) {
    throw new Error(`该方案属于其他键盘（PID ${profile.vendorProductId}）`);
  }

  const rawLayers = getSelectedRawLayers(state);
  if (profile.layers.length !== rawLayers.length) {
    throw new Error(
      `方案层数不匹配：方案 ${profile.layers.length} 层，键盘 ${rawLayers.length} 层`,
    );
  }
  profile.layers.forEach((layer, index) => {
    if (layer.length !== rawLayers[index].keymap.length) {
      throw new Error(`第 ${index + 1} 层按键数量不匹配`);
    }
  });

  const {basicKeyToByte} = getBasicKeyToByte(state);
  const keymap = profile.layers.map((layer) =>
    layer.map((code) =>
      getByteForCode(`${deprecatedKeycodes[code] ?? code}`, basicKeyToByte),
    ),
  );

  await (dispatch(
    saveRawKeymapToDevice(keymap, device),
  ) as unknown as Promise<void>);

  if (profile.macros.length > 0) {
    if (getIsMacroFeatureSupported(state)) {
      await (dispatch(
        saveMacros(device, profile.macros),
      ) as unknown as Promise<void>);
    } else {
      throw new Error('当前键盘不支持宏，无法应用该方案的宏');
    }
  }

  const commands = getCustomCommands(state) as Record<string, number[]>;
  const skipped: string[] = [];
  let menusApplied = 0;
  for (const [name, values] of Object.entries(profile.menuData || {})) {
    const command = commands[name];
    if (!command || !Array.isArray(values) || values.length === 0) {
      skipped.push(name);
      continue;
    }
    await (dispatch(
      updateCustomMenuValue(name, ...command, ...values),
    ) as unknown as Promise<void>);
    menusApplied += 1;
    await sleep(25);
  }

  return {menusApplied, menusSkipped: skipped};
};
