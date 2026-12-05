import styled from 'styled-components';

export const Grid = styled.div`
  height: 100%;
  width: 100%;
  display: grid;
  grid-template-columns: min-content min-content minmax(0, 1fr);
  column-gap: 12px;
  padding: 12px 22px 20px;
  box-sizing: border-box;
  background: transparent;

  > div {
    pointer-events: all;
  }
`;

export const Cell = styled.div`
  border: none;
`;

export const MenuCell = styled(Cell)`
  background: var(--ui_surface);
  border: 1px solid var(--ui_border);
  border-radius: var(--ui_radius);
  box-shadow: var(--ui_shadow);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  min-height: 0;

  overflow-x: hidden;
  overflow-y: auto;

  direction: ltr;

  width: 220px;

  padding: 12px 10px 12px 12px;

  > * {
    width: 100%;
  }
`;

export const OverflowCell = styled(Cell)`
  background: var(--ui_surface);
  border: 1px solid var(--ui_border);
  border-radius: var(--ui_radius);
  box-shadow: var(--ui_shadow);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  overflow: auto;
`;

export const SpanOverflowCell = styled(Cell)`
  background: var(--ui_surface);
  border: 1px solid var(--ui_border);
  border-radius: var(--ui_radius);
  overflow: auto;
  grid-column: span 2;
`;

export const SubmenuCell = styled(Cell)`
  background: transparent;
`;

export const SubmenuOverflowCell = styled(SubmenuCell)`
  background: var(--ui_surface);
  border: 1px solid var(--ui_border);
  border-radius: var(--ui_radius);
  box-shadow: var(--ui_shadow);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  min-width: 80px;
  overflow: auto;
  overflow-x: hidden; /* Override just the horizontal part */
`;

export const SinglePaneFlexCell = styled(Cell)`
  display: flex;
  overflow: hidden;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  position: relative;
`;

export const ConfigureFlexCell = styled(SinglePaneFlexCell)`
  pointer-events: none;
  height: 440px;
`;

export const CategoryIconContainer = styled.span<{$selected?: boolean}>`
  position: relative;
  color: ${(p) => (p.$selected ? 'var(--ui_accent)' : 'var(--ui_muted)')};
  height: 38px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${(p) =>
    p.$selected ? 'var(--ui_accent-soft)' : 'transparent'};
  border-radius: 12px;
  width: 38px;
  transition: all 0.18s ease;

  svg {
    width: 16px;
    height: 16px;
  }

  &:hover {
    color: var(--ui_text);
    background: var(--ui_surface-2);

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

export const IconContainer = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  width: 24px;
  height: 24px;
  flex: 0 0 24px;
  position: relative;

  svg {
    width: 15px;
    height: 15px;
  }

  &:hover > span > div {
    background-color: red;
  }
`;

export const ControlRow = styled.div`
  position: relative;
  width: 100%;
  max-width: 960px;
  border-bottom: 1px solid var(--ui_border);
  font-size: 20px;
  justify-content: space-between;
  display: flex;
  line-height: 50px;
  min-height: 50px;
  box-sizing: border-box;
  padding-left: 5px;
  padding-right: 5px;
`;

export const IndentedControlRow = styled(ControlRow)`
  padding-left: 17px;
`;

export const Label = styled.label`
  color: var(--ui_muted);
  font-weight: 400;
`;

export const SubLabel = styled(Label)`
  font-size: 18px;
  font-style: italic;
  font-weight: 400;
`;

export const Detail = styled.span`
  color: var(--ui_accent);
  display: flex;
  align-items: center;
`;

export const Row = styled.div<{$selected: boolean}>`
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 11px;
  width: 100%;
  white-space: nowrap;
  margin-bottom: 4px;
  padding: 10px 12px;
  box-sizing: border-box;
  border-radius: 12px;
  font-size: 14px;
  line-height: 20px;
  text-transform: none;
  background: ${(p) =>
    p.$selected ? 'var(--ui_accent-soft)' : 'transparent'};
  color: ${(p) => (p.$selected ? 'var(--ui_text)' : 'var(--ui_muted)')};
  border: 1px solid transparent;

  svg {
    height: 16px;
    vertical-align: middle;
  }

  &:hover {
    color: var(--ui_text);
    background: var(--ui_surface-2);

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

export const SubmenuRow = styled(Row)`
  background: ${(p) =>
    p.$selected ? 'var(--ui_accent-soft)' : 'inherit'};
  padding: 9px 12px;
  font-weight: 400;
  min-width: min-content;
  border-color: transparent;
  margin-bottom: 4px;
  color: ${(p) => (p.$selected ? 'var(--ui_text)' : 'var(--ui_muted)')};
  border-radius: 12px;
`;
