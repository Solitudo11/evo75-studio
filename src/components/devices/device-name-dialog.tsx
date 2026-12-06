import {useEffect, useRef, useState} from 'react';
import styled from 'styled-components';
import {useTranslation} from 'react-i18next';
import {useAppSelector} from 'src/store/hooks';
import {
  getIsSelectedDeviceReady,
  getSelectedConnectedDevice,
} from 'src/store/devicesSlice';
import TextInput from 'src/components/inputs/text-input';
import {
  AccentButton,
  PrimaryAccentButton,
} from 'src/components/inputs/accent-button';
import {
  ModalBackground,
  ModalContainer,
} from 'src/components/inputs/dialog-base';
import {isTauri} from 'src/shims/tauri-hid';
import {
  ensureDeviceRegistered,
  getDeviceFingerprint,
  setDeviceName,
  useDeviceRegistry,
} from 'src/utils/device-registry';

const DialogBackground = styled(ModalBackground)`
  z-index: 200;
`;

const DialogContainer = styled(ModalContainer)`
  min-width: 420px;
  width: 420px;
  align-items: stretch;
  gap: 12px;
  padding: 26px;
  z-index: 40;
`;

const DialogTitle = styled.h2`
  margin: 0;
  font-family: var(--ui_font);
  font-size: 20px;
  font-weight: 650;
  color: var(--ui_text);
`;

const DialogText = styled.p`
  margin: 0 0 6px;
  color: var(--ui_muted);
  font-family: var(--ui_font);
  font-size: 13px;
  line-height: 1.55;
`;

const NameInput = styled(TextInput)`
  width: 100%;
  margin-bottom: 4px;
  box-sizing: border-box;
`;

const ButtonRow = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 8px;
`;

/**
 * Shown once per newly connected keyboard in the desktop build. The record is
 * created by the device thunk after the keymap has been read successfully, so
 * this component never names a device that failed to initialize.
 */
export const DeviceNameDialog = () => {
  const {t} = useTranslation();
  const selectedDevice = useAppSelector(getSelectedConnectedDevice);
  const isReady = useAppSelector(getIsSelectedDeviceReady);
  const registry = useDeviceRegistry();
  const [draft, setDraft] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const promptedDevice = useRef<string | null>(null);

  const selectedDeviceId = selectedDevice
    ? getDeviceFingerprint(selectedDevice)
    : null;
  const record = selectedDeviceId
    ? registry.devices.find((item) => item.id === selectedDeviceId)
    : undefined;

  useEffect(() => {
    if (!isTauri() || !isReady || !selectedDevice) return;
    const current = ensureDeviceRegistered(selectedDevice);
    if (
      !current.named &&
      current.id !== promptedDevice.current &&
      promptedDevice.current !== current.id
    ) {
      promptedDevice.current = current.id;
      setDraft(current.customName);
      setIsOpen(true);
    }
  }, [isReady, selectedDevice, registry.devices.length]);

  const finish = (name?: string) => {
    if (!record) return;
    setDeviceName(record.id, name ?? record.customName);
    setIsOpen(false);
  };

  if (!isOpen || !record) return null;

  return (
    <DialogBackground
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) finish();
      }}
    >
      <DialogContainer onMouseDown={(event) => event.stopPropagation()}>
        <DialogTitle>{t('Name your keyboard')}</DialogTitle>
        <DialogText>{t('Name this keyboard so you can find it next time.')}</DialogText>
        <NameInput
          autoFocus
          maxLength={32}
          value={draft}
          placeholder={t('Keyboard name')}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && draft.trim()) finish(draft);
            if (event.key === 'Escape') finish();
          }}
        />
        <ButtonRow>
          <AccentButton onClick={() => finish()}>{t('Later')}</AccentButton>
          <PrimaryAccentButton
            disabled={!draft.trim()}
            onClick={() => finish(draft)}
          >
            {t('Save name')}
          </PrimaryAccentButton>
        </ButtonRow>
      </DialogContainer>
    </DialogBackground>
  );
};
