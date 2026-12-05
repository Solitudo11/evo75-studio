import {useState} from 'react';
import {faAngleDown} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import styled from 'styled-components';
import {useTranslation} from 'react-i18next';
import {useAppDispatch, useAppSelector} from 'src/store/hooks';
import {
  getHostKeyboardLayout,
  updateHostKeyboardLayout,
} from 'src/store/settingsSlice';
import {keymapExtras} from 'src/utils/keymap-extras';

const Container = styled.div`
  position: relative;
  font-size: 13px;
  pointer-events: none;
  font-weight: 500;
  flex: 0 0 auto;
`;

const LayoutTitle = styled.label`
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

const LayoutTag = styled.span`
  color: var(--ui_muted);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.06em;
`;

const LayoutList = styled.ul<{$show: boolean}>`
  padding: 6px;
  border: 1px solid var(--ui_border);
  width: 220px;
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
  overflow-y: auto;
  max-height: 400px;
  transform: ${(props) => (props.$show ? 0 : `translateY(-5px)`)};
`;

const LayoutButton = styled.button<{$selected?: boolean}>`
  display: block;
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

const layoutOptions = Object.entries(keymapExtras).map(([key, value]) => ({
  key,
  label: value.label,
}));

export const HostKeyboardLayoutBadge = () => {
  const {t} = useTranslation();
  const dispatch = useAppDispatch();
  const hostKeyboardLayout = useAppSelector(getHostKeyboardLayout);
  const [showList, setShowList] = useState(false);

  const currentLabel =
    keymapExtras[hostKeyboardLayout]?.label ?? hostKeyboardLayout;

  return (
    <Container>
      <LayoutTitle
        onClick={() => setShowList(!showList)}
        title="键盘布局（仅影响按键标注，不影响界面语言）"
      >
        <LayoutTag>{t('Layout')}</LayoutTag>
        {currentLabel}

        <FontAwesomeIcon
          icon={faAngleDown}
          style={{
            transform: showList ? 'rotate(180deg)' : '',
            transition: 'transform 0.2s ease-out',
            marginLeft: '5px',
          }}
        />
      </LayoutTitle>

      {showList && <ClickCover onClick={() => setShowList(false)} />}

      <LayoutList $show={showList}>
        {layoutOptions.map(({key, label}) => (
          <LayoutButton
            key={key}
            $selected={key === hostKeyboardLayout}
            onClick={() => {
              dispatch(updateHostKeyboardLayout(key));
              setShowList(false);
            }}
          >
            {label}
          </LayoutButton>
        ))}
      </LayoutList>
    </Container>
  );
};