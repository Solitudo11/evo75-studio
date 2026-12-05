import styled from 'styled-components';

type AccentButtonProps = {
  disabled?: boolean;
  onClick?: (...a: any[]) => void;
};

const AccentButtonBase = styled.button<AccentButtonProps>`
  height: 38px;
  padding: 0 16px;
  line-height: 36px;
  min-width: 92px;
  text-align: center;
  outline: none;
  font-size: 14px;
  font-weight: 500;
  font-family: var(--ui_font);
  border-radius: 10px;
  color: var(--ui_text, var(--color_accent));
  border: 1px solid var(--ui_border, var(--color_accent));
  display: inline-block;
  box-sizing: border-box;
  pointer-events: ${(props) => (props.disabled ? 'none' : 'auto')};
  cursor: ${(props) => (props.disabled ? 'not-allowed' : 'pointer')};
  transition: background-color 0.15s ease, border-color 0.15s ease,
    transform 0.15s ease;

  &:hover {
    border: 1px solid var(--ui_text, var(--color_accent));
  }
  &:active {
    transform: translateY(1px);
  }
`;
export const AccentButton = styled(AccentButtonBase)`
  background-color: ${(props) =>
    props.disabled
      ? 'var(--bg_control-disabled)'
      : 'var(--ui_control-bg, var(--bg_outside-accent))'};
  color: ${(props) =>
    props.disabled ? 'var(--ui_muted)' : 'var(--ui_text, var(--color_accent))'};
  border-color: ${(props) =>
    props.disabled
      ? 'var(--ui_border, var(--bg_control))'
      : 'var(--ui_border, var(--color_accent))'};

  &:hover {
    background-color: ${(props) =>
      props.disabled
        ? 'var(--bg_control-disabled)'
        : 'var(--ui_control-hover, var(--bg_outside-accent))'};
    filter: none;
  }
`;
export const AccentButtonLarge = styled(AccentButton)`
  font-size: 18px;
  line-height: 52px;
  height: 52px;
  min-width: 140px;
`;

export const PrimaryAccentButton = styled(AccentButtonBase)`
  color: ${(props) =>
    props.disabled
      ? 'var(--color_label)'
      : 'var(--ui_accent-contrast, var(--color_inside-accent))'};
  border-color: ${(props) =>
    props.disabled
      ? 'var(--ui_border, var(--bg_control))'
      : 'var(--ui_accent, var(--color_accent))'};
  background-color: ${(props) =>
    props.disabled ? 'transparent' : 'var(--ui_accent, var(--color_accent))'};
  &:hover {
    filter: brightness(0.7);
  }
`;
