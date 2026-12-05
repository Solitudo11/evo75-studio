import styled from 'styled-components';

const TextInput = styled.input`
  background: var(--ui_control-bg, none);
  border: 1px solid var(--ui_border, var(--color_accent));
  border-radius: 10px;
  color: var(--ui_text, var(--color_accent));
  font-family: var(--ui_font);
  font-size: 14px;
  margin-bottom: 1.5rem;
  padding: 10px 12px;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;

  &:focus {
    border-color: var(--ui_text, var(--color_accent));
    box-shadow: 0 0 0 3px var(--ui_accent-soft, transparent);
    outline: none;
  }

  &::placeholder {
    color: var(--ui_muted, var(--color_control));
  }
`;

export default TextInput;
