import {useMemo} from 'react';
import {useDispatch} from 'react-redux';
import {useAppSelector} from 'src/store/hooks';
import {
  getNumberOfLayers,
  getSelectedLayerIndex,
  setLayer,
} from 'src/store/keymapSlice';
import styled from 'styled-components';
import {useTranslation} from 'react-i18next';

const Container = styled.div`
  position: absolute;
  left: 24px;
  top: 16px;
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 5px 7px 5px 12px;
  border: 1px solid var(--ui_border);
  border-radius: 14px;
  background: var(--ui_surface);
  box-shadow: var(--ui_shadow);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
`;

const Label = styled.label`
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--ui_muted);
  margin-right: 6px;
`;

const LayerButton = styled.button<{$selected?: boolean}>`
  outline: none;
  border: none;
  width: 30px;
  height: 30px;
  border-radius: 9px;
  font-variant-numeric: tabular-nums;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.16s ease;
  background: ${(props) =>
    props.$selected ? 'var(--ui_accent)' : 'transparent'};
  color: ${(props) =>
    props.$selected ? 'var(--ui_accent-contrast)' : 'var(--ui_muted)'};

  &:hover {
    background: ${(props) =>
      props.$selected ? 'var(--ui_accent)' : 'var(--ui_surface-2)'};
    color: ${(props) =>
      props.$selected ? 'var(--ui_accent-contrast)' : 'var(--ui_text)'};
  }
`;

export const LayerControl = () => {
  const {t} = useTranslation();
  const dispatch = useDispatch();
  const numberOfLayers = useAppSelector(getNumberOfLayers);
  const selectedLayerIndex = useAppSelector(getSelectedLayerIndex);

  const Layers = useMemo(
    () =>
      new Array(numberOfLayers)
        .fill(0)
        .map((_, idx) => idx)
        .map((layerLabel) => (
          <LayerButton
            key={layerLabel}
            $selected={layerLabel === selectedLayerIndex}
            onClick={() => dispatch(setLayer(layerLabel))}
          >
            {layerLabel}
          </LayerButton>
        )),
    [numberOfLayers, selectedLayerIndex],
  );

  return (
    <Container>
      <Label>{t('Layer')}</Label>
      {Layers}
    </Container>
  );
};
