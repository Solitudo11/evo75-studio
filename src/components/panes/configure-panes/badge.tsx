import React, {useMemo, useState} from 'react';
import styled from 'styled-components';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faAngleDown, faPen, faPlus} from '@fortawesome/free-solid-svg-icons';
import {HID} from '../../../shims/node-hid';
import type {VIADefinitionV2, VIADefinitionV3} from '@the-via/reader';
import type {ConnectedDevice} from '../../../types/types';
import {useAppDispatch, useAppSelector} from 'src/store/hooks';
import {
  getDefinitions,
  getSelectedDefinition,
} from 'src/store/definitionsSlice';
import {
  getConnectedDevices,
  getSelectedConnectedDevice,
  getSelectedDevicePath,
} from 'src/store/devicesSlice';
import {selectConnectedDeviceByPath} from 'src/store/devicesThunks';
import {isElectron} from 'src/utils/running-context';
import {RenameDeviceDialog} from 'src/components/devices/rename-device-dialog';
import {
  getDeviceFingerprint,
  useDeviceRegistry,
} from 'src/utils/device-registry';
import {useTranslation} from 'react-i18next';
import {
  getConnectedDefinitionNames,
  getSelectedDefinitionName,
} from 'src/store/definitionNameSlice';

const Container = styled.div`
  position: relative;
  font-size: 13px;
  pointer-events: none;
  font-weight: 500;
  flex: 0 0 auto;
`;

const KeyboardTitle = styled.label`
  pointer-events: all;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 10px;
  box-sizing: border-box;
  background: var(--ui_surface-2);
  border-radius: 999px;
  font-size: 12px;
  font-weight: 500;
  text-transform: none;
  color: var(--ui_text);
  border: 1px solid var(--ui_border);
  box-shadow: none;
  cursor: pointer;
  transition: all 0.16s ease-out;
  white-space: nowrap;

  &:hover {
    background: var(--ui_accent-soft);
    border-color: var(--ui_accent);
  }
`;

const KeyboardList = styled.ul<{$show: boolean}>`
  padding: 6px;
  border: 1px solid var(--ui_border);
  width: 200px;
  border-radius: 14px;
  background-color: var(--ui_surface-solid);
  box-shadow: var(--ui_shadow);
  margin: 0;
  margin-top: 8px;
  right: 0;
  position: absolute;
  pointer-events: ${(props) => (props.$show ? 'all' : 'none')};
  transition: all 0.2s ease-out;
  z-index: 11;
  opacity: ${(props) => (props.$show ? 1 : 0)};
  overflow: hidden;
  transform: ${(props) => (props.$show ? 0 : `translateY(-5px)`)};
`;

const KeyboardButton = styled.button<{$selected?: boolean}>`
  display: flex;
  align-items: center;
  gap: 8px;
  outline: none;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  width: 100%;
  border: none;
  border-radius: 9px;
  background: ${(props) =>
    props.$selected ? 'var(--ui_accent-soft)' : 'transparent'};
  color: ${(props) =>
    props.$selected ? 'var(--ui_text)' : 'var(--ui_muted)'};
  cursor: pointer;
  text-align: left;
  font-size: 13px;
  text-transform: none;
  padding: 9px 10px;

  &:hover {
    border: none;
    background: ${(props) =>
      props.$selected ? 'var(--ui_accent-soft)' : 'var(--ui_surface-2)'};
    color: var(--ui_text);
  }
`;

const ClickCover = styled.div`
  position: fixed;
  z-index: 10;
  pointer-events: all;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  opacity: 0.4;
  background: rgba(0, 0, 0, 0.75);
`;

const MenuDivider = styled.div`
  height: 1px;
  margin: 6px 4px;
  background: var(--ui_border);
`;

type ConnectedKeyboardDefinition = [
  string,
  VIADefinitionV2 | VIADefinitionV3,
  string,
];

const KeyboardSelectors: React.FC<{
  show: boolean;
  keyboards: ConnectedKeyboardDefinition[];
  selectedPath: string;
  onClickOut: () => void;
  selectKeyboard: (kb: string) => void;
  onRename: () => void;
}> = (props) => {
  const {t} = useTranslation();

  const requestAndChangeDevice = async () => {
    const device = await HID.requestDevice();

    if (device) {
      props.selectKeyboard((device as any).__path);
    }
  };

  return (
    <>
      {props.show && <ClickCover onClick={props.onClickOut} />}

      <KeyboardList $show={props.show}>
        {props.keyboards.map(([path, , name]) => {
          return (
            <KeyboardButton
              $selected={path === props.selectedPath}
              key={path}
              onClick={() => props.selectKeyboard(path as string)}
            >
              {name}
            </KeyboardButton>
          );
        })}

        <MenuDivider />
        <KeyboardButton onClick={props.onRename}>
          <FontAwesomeIcon icon={faPen} style={{width: '14px'}} />
          {t('Edit keyboard name')}
        </KeyboardButton>

        {!isElectron && (
          <KeyboardButton onClick={requestAndChangeDevice}>
            {t('Authorize New')}
            <FontAwesomeIcon icon={faPlus} style={{marginLeft: '10px'}} />
          </KeyboardButton>
        )}
      </KeyboardList>
    </>
  );
};

export const Badge = () => {
  const {t} = useTranslation();
  const dispatch = useAppDispatch();
  const definitions = useAppSelector(getDefinitions);
  const selectedDefinition = useAppSelector(getSelectedDefinition);
  const selectedDefinitionName = useAppSelector(getSelectedDefinitionName);
  const getConnectedDefinitionName = useAppSelector(
    getConnectedDefinitionNames,
  );
  const connectedDevices = useAppSelector(getConnectedDevices);
  const selectedPath = useAppSelector(getSelectedDevicePath);
  const selectedDevice = useAppSelector(getSelectedConnectedDevice);
  const registry = useDeviceRegistry();
  const [showList, setShowList] = useState(false);
  const [showRename, setShowRename] = useState(false);

  const selectedDeviceRecord = selectedDevice
    ? registry.devices.find(
        (record) => record.id === getDeviceFingerprint(selectedDevice),
      )
    : undefined;
  const selectedDisplayName =
    selectedDeviceRecord?.customName || selectedDefinitionName;

  const connectedKeyboardDefinitions: ConnectedKeyboardDefinition[] = useMemo(
    () =>
      Object.entries(connectedDevices)
        .map<ConnectedKeyboardDefinition>(([path, device]) => {
          const connectedDevice = device as ConnectedDevice;
          const record = registry.devices.find(
            (item) => item.id === getDeviceFingerprint(connectedDevice),
          );

          return [
            path,
            definitions[connectedDevice.vendorProductId] &&
              definitions[connectedDevice.vendorProductId][
                connectedDevice.requiredDefinitionVersion
              ],
            record?.customName || getConnectedDefinitionName(connectedDevice),
          ];
        })
        .filter((i) => i[1]),
    [
      connectedDevices,
      definitions,
      getConnectedDefinitionName,
      registry.devices,
    ],
  );

  if (!selectedDefinition || !selectedPath) {
    return null;
  }

  return (
    <Container>
      <KeyboardTitle
        onClick={() => setShowList(!showList)}
        title={t('Select keyboard')}
      >
        {selectedDisplayName}

        <FontAwesomeIcon
          icon={faAngleDown}
          style={{
            transform: showList ? 'rotate(180deg)' : '',
            transition: 'transform 0.2s ease-out',
            marginLeft: '5px',
          }}
        />
      </KeyboardTitle>

      <KeyboardSelectors
        show={showList}
        selectedPath={selectedPath}
        keyboards={connectedKeyboardDefinitions}
        onClickOut={() => setShowList(false)}
        selectKeyboard={(path) => {
          dispatch(selectConnectedDeviceByPath(path));
          setShowList(false);
        }}
        onRename={() => {
          setShowList(false);
          setShowRename(true);
        }}
      />

      {showRename && (
        <RenameDeviceDialog
          device={selectedDevice}
          onClose={() => setShowRename(false)}
        />
      )}
    </Container>
  );
};