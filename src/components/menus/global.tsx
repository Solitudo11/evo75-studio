import React, {useMemo} from 'react';
import styled from 'styled-components';
import {Link, useLocation} from 'wouter';
import PANES from '../../utils/pane-config';
import {useAppDispatch, useAppSelector} from 'src/store/hooks';
import {
  getShowConsoleTab,
  getShowDesignTab,
  getThemeMode,
  toggleThemeMode,
} from 'src/store/settingsSlice';
import {getIsSelectedDeviceReady} from 'src/store/devicesSlice';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faMoon, faSun} from '@fortawesome/free-solid-svg-icons';
import {CategoryMenuTooltip} from '../inputs/tooltip';
import {CategoryIconContainer} from '../panes/grid';
import {ErrorLink, ErrorsPaneConfig} from '../panes/errors';
import {ExternalLinks} from './external-links';
import {useTranslation} from 'react-i18next';
import {LanguageSelect} from './language-select';
import {Badge} from '../panes/configure-panes/badge';
import {HostKeyboardLayoutBadge} from '../panes/configure-panes/host-keyboard-layout-badge';
import {ColorwaySelect} from './colorway-select';

const Container = styled.div`
  width: 100vw;
  height: 64px;
  padding: 0 22px;
  box-sizing: border-box;
  border-bottom: 1px solid var(--ui_border);
  display: flex;
  align-items: center;
  gap: 18px;
  position: relative;
  z-index: 20;
`;

const Brand = styled.div`
  display: flex;
  align-items: baseline;
  gap: 8px;
  min-width: 178px;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.13em;
  color: var(--ui_text);
  text-transform: uppercase;
  white-space: nowrap;

  &::before {
    content: '';
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--ui_accent);
    box-shadow: 0 0 14px var(--ui_accent);
    transform: translateY(-1px);
  }

  span {
    color: var(--ui_muted);
    font-size: 9px;
    font-weight: 600;
    letter-spacing: 0.24em;
  }
`;

const StatusPill = styled.div<{$ready: boolean}>`
  display: flex;
  align-items: center;
  gap: 7px;
  height: 30px;
  padding: 0 12px;
  border: 1px solid var(--ui_border);
  border-radius: 999px;
  background: var(--ui_surface-2);
  color: var(--ui_muted);
  font-size: 12px;
  letter-spacing: 0.02em;
  white-space: nowrap;
`;

const StatusDot = styled.span<{$ready: boolean}>`
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: ${(p) => (p.$ready ? '#62d38b' : 'var(--ui_muted)')};
  box-shadow: ${(p) =>
    p.$ready ? '0 0 10px rgba(98, 211, 139, 0.85)' : 'none'};
`;

const TopDeviceGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 0 0 auto;
  min-width: 0;
`;

const Nav = styled.nav`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  flex: 1;
  min-width: 0;
`;

const RightControls = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 0 0 auto;
  min-width: 0;
`;

const ThemeToggle = styled.button`
  width: 34px;
  height: 34px;
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--ui_border);
  border-radius: 10px;
  background: var(--ui_surface-2);
  color: var(--ui_muted);
  cursor: pointer;
  transition: all 0.18s ease;

  &:hover {
    background: var(--ui_accent-soft);
    color: var(--ui_accent);
  }

  svg {
    width: 14px;
    height: 14px;
  }
`;

const {DEBUG_PROD, MODE, DEV} = import.meta.env;
const showDebugPane = MODE === 'development' || DEBUG_PROD === 'true' || DEV;

const GlobalContainer = styled(Container)`
  background: var(--ui_surface-solid);
`;

export const UnconnectedGlobalMenu = () => {
  const {t} = useTranslation();
  const dispatch = useAppDispatch();
  const showDesignTab = useAppSelector(getShowDesignTab);
  const showConsoleTab = useAppSelector(getShowConsoleTab);
  const themeMode = useAppSelector(getThemeMode);
  const isReady = useAppSelector(getIsSelectedDeviceReady);

  const [location] = useLocation();

  const Panes = useMemo(() => {
    return PANES.filter((pane) => pane.key !== ErrorsPaneConfig.key).map(
      (pane) => {
        if (pane.key === 'design' && !showDesignTab) return null;
        if (pane.key === 'console' && !showConsoleTab) return null;
        if (pane.key === 'debug' && !showDebugPane) return null;
        return (
          <Link key={pane.key} to={pane.path}>
            <CategoryIconContainer $selected={pane.path === location}>
              <FontAwesomeIcon size={'lg'} icon={pane.icon} />
              <CategoryMenuTooltip>{t(pane.title)}</CategoryMenuTooltip>
            </CategoryIconContainer>
          </Link>
        );
      },
    );
  }, [location, showConsoleTab, showDesignTab]);

  return (
    <React.Fragment>
      <GlobalContainer>
        <Brand>
          EVO75<span>STUDIO</span>
        </Brand>
        <TopDeviceGroup>
          <StatusPill $ready={isReady}>
            <StatusDot $ready={isReady} />
            {isReady ? t('Connected') : t('Waiting for device')}
          </StatusPill>
          <Badge />
          <HostKeyboardLayoutBadge />
        </TopDeviceGroup>
        <Nav>{Panes}</Nav>
        <RightControls>
          <ColorwaySelect />
          <ErrorLink />
          <ThemeToggle
            onClick={() => dispatch(toggleThemeMode())}
            title={t('Toggle theme')}
          >
            <FontAwesomeIcon icon={themeMode === 'dark' ? faSun : faMoon} />
          </ThemeToggle>
          <LanguageSelect />
          <ExternalLinks />
        </RightControls>
      </GlobalContainer>
    </React.Fragment>
  );
};
