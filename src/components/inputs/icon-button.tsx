import styled from 'styled-components';

export const IconButton = styled.button`
  appearance: none;
  width: 38px;
  height: 34px;
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 9px;
  cursor: pointer;
  padding: 6px;
  line-height: initial;
  font-size: initial;
  color: ${(props) =>
    props.disabled ? 'var(--ui_muted)' : 'var(--ui_muted)'};
  transition: background-color 0.15s ease, color 0.15s ease;
  &:disabled {
    cursor: not-allowed;
    opacity: 0.45;
    background: transparent;
  }
  &:hover {
    color: var(--ui_text);
    background-color: var(--ui_accent-soft);
  }

  svg {
    color: inherit;
  }
  &:hover {
    color: var(--ui_text);
    & .tooltip {
      transform: scale(1) translateX(0px);
      opacity: 1;
    }
  }
  .tooltip {
    transform: translateX(-5px) scale(0.6);
    opacity: 0;
  }
`;

export const IconButtonUnfilledContainer = styled(IconButton)`
  cursor: pointer;
  background: var(--ui_control-bg, transparent);
  border: 1px solid var(--ui_border, var(--color_accent));
  width: 32px;
  height: 32px;
  border-radius: 9px;
  justify-content: center;
  display: inline-flex;
  align-items: center;
`;

export const IconButtonContainer = styled(IconButton)`
  cursor: pointer;
  background: transparent;
  border-right: none;
`;

export const IconToggleContainer = styled(IconButton)<{$selected: boolean}>`
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
  background: ${(props) =>
    props.$selected
      ? 'var(--ui_accent, var(--color_accent))'
      : 'transparent'};
  color: ${(props) =>
    props.$selected
      ? 'var(--ui_accent-contrast, var(--color_inside-accent))'
      : 'var(--ui_muted)'};
  svg {
    color: inherit;
  }
  &:hover {
    background: ${(props) =>
      props.$selected
        ? 'var(--ui_accent, var(--color_accent))'
        : 'var(--ui_accent-soft)'};
    color: ${(props) =>
      props.$selected
        ? 'var(--ui_accent-contrast, var(--color_inside-accent))'
        : 'var(--ui_text)'};
    svg {
      color: inherit;
    }
  }
  border-right: none;
`;
