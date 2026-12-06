import {useMemo, useState} from 'react';
import {faCheck, faPalette} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import styled from 'styled-components';
import {useTranslation} from 'react-i18next';
import {useAppDispatch, useAppSelector} from 'src/store/hooks';
import {getThemeName, updateThemeName} from 'src/store/settingsSlice';
import {THEMES, Theme} from 'src/utils/themes';

const COLORWAYS: {id: keyof typeof THEMES; labelKey: string}[] = [
  {id: 'EVO75_WARM_SILVER', labelKey: 'EVO75 WARM SILVER'},
  {id: 'EVO75_ICE_BLUE', labelKey: 'EVO75 ICE BLUE'},
  {id: 'EVO75_LIGHT_SAGE', labelKey: 'EVO75 LIGHT SAGE'},
  {id: 'EVO75_SAND_GOLD', labelKey: 'EVO75 SAND GOLD'},
  {id: 'EVO75_BASALT_GREY', labelKey: 'EVO75 BASALT GREY'},
  {id: 'EVO75_TYRIAN', labelKey: 'EVO75 TYRIAN'},
  {id: 'EVO75_NOVA_WHITE', labelKey: 'EVO75 NOVA WHITE'},
  {id: 'EVO75_BABY_PINK', labelKey: 'EVO75 BABY PINK'},
  {id: 'EVO75_ECLIPSE_GREY', labelKey: 'EVO75 ECLIPSE GREY'},
  {id: 'EVO75_NEBULA', labelKey: 'EVO75 NEBULA'},
];

const Wrapper = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  pointer-events: auto;
`;

const Trigger = styled.button`
  width: 34px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--ui_border);
  border-radius: 10px;
  background: var(--ui_surface-2);
  color: var(--ui_muted);
  cursor: pointer;
  transition: all 0.18s ease;

  &:hover,
  &[aria-expanded='true'] {
    background: var(--ui_accent-soft);
    color: var(--ui_accent);
  }

  svg {
    width: 14px;
    height: 14px;
  }
`;

const Popover = styled.div<{$show: boolean}>`
  position: fixed;
  top: 50%;
  left: 50%;
  z-index: 40;
  width: 300px;
  padding: 10px;
  box-sizing: border-box;
  border: 1px solid var(--ui_border);
  border-radius: 16px;
  background: var(--ui_surface-solid);
  box-shadow: var(--ui_shadow);
  pointer-events: ${(p) => (p.$show ? 'all' : 'none')};
  opacity: ${(p) => (p.$show ? 1 : 0)};
  transform: translate(-50%, calc(-50% + 8px));
  transition: all 0.16s ease;
  ${(p) => (p.$show ? 'transform: translate(-50%, -50%);' : '')}
`;

const PopoverTitle = styled.div`
  padding: 6px 8px 8px;
  color: var(--ui_muted);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
`;

const Option = styled.button<{$selected: boolean}>`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  border: none;
  border-radius: 9px;
  background: ${(p) => (p.$selected ? 'var(--ui_accent-soft)' : 'transparent')};
  color: var(--ui_text);
  cursor: pointer;
  text-align: left;
  font-size: 13px;
  transition: background 0.14s ease;

  &:hover {
    background: var(--ui_surface-2);
  }
`;

const Swatches = styled.span`
  display: flex;
  gap: 2px;
  flex: 0 0 auto;
`;

const Swatch = styled.span<{$color: string}>`
  width: 14px;
  height: 14px;
  border-radius: 4px;
  background: ${(p) => p.$color};
  border: 1px solid var(--ui_border);
`;

const Label = styled.span`
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const Check = styled.span`
  color: var(--ui_accent);
  font-size: 11px;
`;

const Cover = styled.div`
  position: fixed;
  inset: 0;
  z-index: 30;
`;

export const ColorwaySelect = () => {
  const dispatch = useAppDispatch();
  const {t} = useTranslation();
  const themeName = useAppSelector(getThemeName);
  const [show, setShow] = useState(false);

  const options = useMemo(
    () =>
      COLORWAYS.map((item) => {
        const theme = THEMES[item.id] as Theme;
        return {...item, theme};
      }),
    [],
  );

  return (
    <Wrapper>
      <Trigger
        type="button"
        title={t('Colorway')}
        aria-label={t('Colorway')}
        aria-expanded={show}
        onClick={() => setShow((value) => !value)}
      >
        <FontAwesomeIcon icon={faPalette} />
      </Trigger>

      {show && <Cover onClick={() => setShow(false)} />}

      <Popover $show={show}>
        <PopoverTitle>{t('Keyboard colorway')}</PopoverTitle>
        {options.map(({id, labelKey, theme}) => {
          const selected = themeName === id;
          return (
            <Option
              $selected={selected}
              key={id}
              onClick={() => {
                dispatch(updateThemeName(id));
                setShow(false);
              }}
            >
              <Swatches>
                <Swatch $color={theme.case?.c ?? theme.accent.c} />
                <Swatch $color={theme.alpha.c} />
                <Swatch $color={theme.mod.c} />
                <Swatch $color={theme.accent.c} />
              </Swatches>
              <Label>{t(labelKey)}</Label>
              {selected && (
                <Check>
                  <FontAwesomeIcon icon={faCheck} />
                </Check>
              )}
            </Option>
          );
        })}
      </Popover>
    </Wrapper>
  );
};
