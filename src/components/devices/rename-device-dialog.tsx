import {useEffect, useState} from 'react';
import styled from 'styled-components';
import {useTranslation} from 'react-i18next';
import TextInput from 'src/components/inputs/text-input';
import {
  AccentButton,
  PrimaryAccentButton,
} from 'src/components/inputs/accent-button';
import {
  ModalBackground,
  ModalContainer,
} from 'src/components/inputs/dialog-base';
import type {ConnectedDevice} from 'src/types/types';
import {
  ensureDeviceRegistered,
  getDeviceFingerprint,
  setDeviceName,
  useDeviceRegistry,
} from 'src/utils/device-registry';

const DialogBackground = styled(ModalBackground)`
  z-index: 210;
`;

const DialogContainer = styled(ModalContainer)`
  min-width: 420px;
  width: 420px;
  align-items: stretch;
  gap: 12px;
  padding: 26px;
  z-index: 41;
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

type Props = {
  device: ConnectedDevice | null;
  onClose: () => void;
};

export const RenameDeviceDialog = ({device, onClose}: Props) => {
  const {t} = useTranslation();
  const registry = useDeviceRegistry();
  const record = device
    ? registry.devices.find(
        (item) => item.id === getDeviceFingerprint(device),
      )
    : undefined;
  const [draft, setDraft] = useState('');

  useEffect(() => {
    if (!device) return;
    setDraft(record?.customName || device.productName || 'EVO75');
  }, [device?.path, record?.customName]);

  if (!device) return null;

  const save = () => {
    const id = record?.id ?? ensureDeviceRegistered(device).id;
    const name = draft.trim() || device.productName || 'EVO75';
    setDeviceName(id, name);
    onClose();
  };

  return (
    <DialogBackground
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <DialogContainer onMouseDown={(event) => event.stopPropagation()}>
        <DialogTitle>{t('Edit keyboard name')}</DialogTitle>
        <DialogText>
          {t('Change the name shown in the top bar and device list.')}
        </DialogText>
        <NameInput
          autoFocus
          maxLength={32}
          value={draft}
          placeholder={t('Keyboard name')}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && draft.trim()) save();
            if (event.key === 'Escape') onClose();
          }}
        />
        <ButtonRow>
          <AccentButton onClick={onClose}>{t('Cancel')}</AccentButton>
          <PrimaryAccentButton disabled={!draft.trim()} onClick={save}>
            {t('Save name')}
          </PrimaryAccentButton>
        </ButtonRow>
      </DialogContainer>
    </DialogBackground>
  );
};
