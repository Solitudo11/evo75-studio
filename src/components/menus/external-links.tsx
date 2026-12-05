import {faDiscord, faGithub} from '@fortawesome/free-brands-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import styled from 'styled-components';
import {VIALogo} from '../icons/via';
import {CategoryMenuTooltip} from '../inputs/tooltip';

const ExternalLinkContainer = styled.span`
  display: flex;
  align-items: center;
  gap: 6px;
  margin-left: 4px;
  padding-left: 10px;
  border-left: 1px solid var(--ui_border);
`;

const LinkButton = styled.a`
  position: relative;
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--ui_border);
  border-radius: 9px;
  background: var(--ui_surface-2);
  color: var(--ui_muted);
  cursor: pointer;
  transition: all 0.18s ease;

  &:hover {
    background: var(--ui_accent-soft);
    color: var(--ui_accent);
  }

  svg {
    width: 15px !important;
    height: 15px;
  }
`;

export const ExternalLinks = () => (
  <ExternalLinkContainer>
    <LinkButton
      href="https://caniusevia.com/"
      target="_blank"
      rel="noreferrer"
      aria-label="VIA firmware and docs"
    >
      <VIALogo height="17px" fill="currentColor" />
      <CategoryMenuTooltip>Firmware + Docs</CategoryMenuTooltip>
    </LinkButton>
    <LinkButton
      href="https://discord.gg/NStTR5YaPB"
      target="_blank"
      rel="noreferrer"
      aria-label="Discord"
    >
      <FontAwesomeIcon icon={faDiscord} />
      <CategoryMenuTooltip>Discord</CategoryMenuTooltip>
    </LinkButton>
    <LinkButton
      href="https://github.com/Solitudo11/evo75-studio"
      target="_blank"
      rel="noreferrer"
      aria-label="GitHub"
    >
      <FontAwesomeIcon icon={faGithub} />
      <CategoryMenuTooltip>GitHub</CategoryMenuTooltip>
    </LinkButton>
  </ExternalLinkContainer>
);
