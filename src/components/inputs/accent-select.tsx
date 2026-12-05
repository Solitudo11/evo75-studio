import React from 'react';
import Select, {Props} from 'react-select';
const customStyles = {
  container: (provided: any) => ({
    ...provided,
    lineHeight: 'initial',
    flex: 1,
  }),
  control: (provided: any, state: any) => ({
    ...provided,
    minHeight: 38,
    borderRadius: 10,
    border: `1px solid ${
      state.isFocused ? 'var(--ui_text)' : 'var(--ui_border)'
    }`,
    background: 'var(--ui_control-bg, var(--bg_menu))',
    boxShadow: state.isFocused ? '0 0 0 3px var(--ui_accent-soft)' : 'none',
    color: 'var(--ui_text)',
    overflow: 'hidden',
    width: state.selectProps.width || 250,
    transition: 'border-color .15s ease, box-shadow .15s ease',
    ':hover': {
      borderColor: 'var(--ui_text)',
    },
  }),
  valueContainer: (provided: any) => ({
    ...provided,
    padding: '2px 10px',
  }),
  singleValue: (provided: any) => ({
    ...provided,
    color: 'var(--ui_text)',
    fontSize: 13,
  }),
  placeholder: (provided: any) => ({
    ...provided,
    color: 'var(--ui_muted)',
    fontSize: 13,
  }),
  input: (provided: any) => ({
    ...provided,
    color: 'var(--ui_text)',
  }),
  dropdownIndicator: (provided: any) => ({
    ...provided,
    color: 'var(--ui_muted)',
    padding: '0 8px',
  }),
  indicatorSeparator: () => ({display: 'none'}),
  menu: (provided: any) => ({
    ...provided,
    background: 'var(--ui_surface-solid)',
    border: '1px solid var(--ui_border)',
    borderRadius: 12,
    overflow: 'hidden',
    boxShadow: 'var(--ui_shadow)',
    marginTop: 6,
    zIndex: 10,
  }),
  menuList: (provided: any) => ({
    ...provided,
    background: 'var(--ui_surface-solid)',
    padding: 4,
    maxHeight: 260,
  }),
  option: (provided: any, state: any) => ({
    ...provided,
    borderRadius: 8,
    padding: '8px 10px',
    fontSize: 13,
    cursor: 'pointer',
    background: state.isSelected
      ? 'var(--ui_accent)'
      : state.isFocused
        ? 'var(--ui_accent-soft)'
        : 'transparent',
    color: state.isSelected
      ? 'var(--ui_accent-contrast)'
      : 'var(--ui_text)',
    ':active': {
      background: 'var(--ui_accent-soft)',
    },
  }),
};

export const AccentSelect: React.FC<Props> = (props) => (
  <Select {...props} styles={customStyles} />
);
