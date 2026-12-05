import React, {useState} from 'react';
import styled from 'styled-components';
import {faLightbulb} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {useTranslation} from 'react-i18next';
import {CenterPane} from '../pane';
import {SpanOverflowCell} from '../grid';
import {useAppDispatch, useAppSelector} from 'src/store/hooks';
import {
  getCustomCommands,
  getSelectedCustomMenuData,
  updateCustomMenuValue,
} from 'src/store/menusSlice';
import {getSelectedDefinition} from 'src/store/definitionsSlice';

const PaneBase = styled(CenterPane)`
  height: 100%;
  overflow-y: auto;
  background: var(--color_dark_grey);
`;

const Container = styled.div`
  width: 100%;
  max-width: 760px;
  margin: 0 auto;
  padding: 22px 20px 48px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

const Heading = styled.h2`
  margin: 0;
  font-size: 1.35rem;
  font-weight: 600;
  color: var(--color_label-highlighted);
`;

const Sub = styled.p`
  margin: 0;
  font-size: 0.85rem;
  line-height: 1.55;
  color: var(--color_label);
`;

const Current = styled.div`
  font-size: 0.8rem;
  color: var(--color_label);
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid var(--color_medium-grey);
  background: rgba(255, 255, 255, 0.03);
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 12px;
`;

const Card = styled.button`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  text-align: left;
  padding: 14px;
  border-radius: 10px;
  border: 1px solid var(--color_medium-grey);
  background: rgba(255, 255, 255, 0.035);
  color: var(--color_label);
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease;

  &:hover {
    border-color: var(--color_accent);
    background: rgba(224, 122, 95, 0.08);
  }

  &:disabled {
    opacity: 0.5;
    cursor: default;
  }
`;

const Swatch = styled.span<{$color: string}>`
  display: inline-block;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  flex-shrink: 0;
  margin-top: 2px;
  background: ${(props) => props.$color};
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.18) inset;
`;

const CardBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
`;

const CardTitle = styled.span`
  font-size: 0.92rem;
  font-weight: 600;
  color: var(--color_label-highlighted);
`;

const CardDesc = styled.span`
  font-size: 0.76rem;
  line-height: 1.45;
  color: var(--color_label);
`;

const Message = styled.div<{$error?: boolean}>`
  padding: 10px 12px;
  border-radius: 8px;
  font-size: 0.82rem;
  line-height: 1.5;
  color: ${(props) =>
    props.$error ? '#ffb4a8' : 'var(--color_label-highlighted)'};
  background: ${(props) =>
    props.$error ? 'rgba(209, 94, 94, 0.15)' : 'rgba(120, 200, 150, 0.12)'};
  border: 1px solid
    ${(props) =>
      props.$error ? 'rgba(209, 94, 94, 0.5)' : 'rgba(120, 200, 150, 0.35)'};
`;

const STRIP = {
  brightness: 'id_qmk_rgblight_brightness',
  effect: 'id_qmk_rgblight_effect',
  speed: 'id_qmk_rgblight_effect_speed',
  color: 'id_qmk_rgblight_color',
};
const MATRIX = {
  brightness: 'id_qmk_rgb_matrix_brightness',
  effect: 'id_qmk_rgb_matrix_effect',
  speed: 'id_qmk_rgb_matrix_effect_speed',
  color: 'id_qmk_rgb_matrix_color',
};

type Preset = {
  id: string;
  name: string;
  description: string;
  swatch: string;
  entries: [string, number[]][];
};

const stripEntries = (
  effect: number,
  brightness: number,
  speed: number,
  color: [number, number],
): [string, number[]][] => [
  [STRIP.brightness, [brightness]],
  [STRIP.speed, [speed]],
  [STRIP.color, color],
  [STRIP.effect, [effect]],
];

const matrixEntries = (
  effect: number,
  brightness: number,
  speed: number,
  color: [number, number],
): [string, number[]][] => [
  [MATRIX.brightness, [brightness]],
  [MATRIX.speed, [speed]],
  [MATRIX.color, color],
  [MATRIX.effect, [effect]],
];

const PRESETS: Preset[] = [
  {
    id: 'off',
    name: '全关',
    description: '关闭 RGB 灯带与单键灯效',
    swatch: '#3a3a3a',
    entries: [
      [STRIP.effect, [0]],
      [STRIP.brightness, [0]],
      [MATRIX.effect, [0]],
      [MATRIX.brightness, [0]],
    ],
  },
  {
    id: 'white',
    name: '纯白常亮',
    description: '干净的白光，适合办公',
    swatch: '#f4efe6',
    entries: [
      ...stripEntries(9, 105, 0, [0, 0]),
      ...matrixEntries(1, 128, 0, [0, 0]),
    ],
  },
  {
    id: 'warm',
    name: '暖白',
    description: '偏暖的桌面氛围',
    swatch: '#f0c58a',
    entries: [
      ...stripEntries(9, 92, 0, [22, 46]),
      ...matrixEntries(1, 112, 0, [22, 46]),
    ],
  },
  {
    id: 'ice',
    name: '冰蓝',
    description: '冷色常亮，清爽干净',
    swatch: '#7fd4ff',
    entries: [
      ...stripEntries(9, 96, 0, [146, 255]),
      ...matrixEntries(1, 118, 0, [146, 255]),
    ],
  },
  {
    id: 'breathe',
    name: '呼吸',
    description: '缓慢明暗呼吸',
    swatch: '#d887ff',
    entries: [
      ...stripEntries(7, 82, 2, [160, 255]),
      ...matrixEntries(5, 98, 2, [160, 255]),
    ],
  },
  {
    id: 'wave',
    name: '波浪',
    description: '彩色波浪从左到右流动',
    swatch: '#ff8a5c',
    entries: [
      ...stripEntries(1, 90, 2, [0, 255]),
      ...matrixEntries(13, 110, 2, [0, 255]),
    ],
  },
  {
    id: 'spectrum',
    name: '光谱循环',
    description: '彩虹色循环渐变',
    swatch: 'conic-gradient(#ff5f6d, #ffc371, #7ee8a2, #5bc8ff, #a78bfa, #ff5f6d)',
    entries: [
      ...stripEntries(6, 100, 3, [0, 0]),
      ...matrixEntries(12, 120, 3, [0, 0]),
    ],
  },
  {
    id: 'rain',
    name: '雨滴',
    description: '单键灯随机落下',
    swatch: '#6fb7ff',
    entries: [
      ...stripEntries(2, 78, 2, [200, 255]),
      ...matrixEntries(24, 108, 2, [200, 255]),
    ],
  },
];

const STRIP_EFFECT_NAMES: Record<number, string> = {
  0: '关闭',
  1: '波浪 RGB',
  2: '波浪 1',
  3: '波浪 2',
  4: '固定双色',
  5: '固定波浪',
  6: '光谱',
  7: '呼吸',
  8: '呼吸混色',
  9: '常亮',
  10: '关机灯效',
};
const MATRIX_EFFECT_NAMES: Record<number, string> = {
  0: '全关',
  1: '常亮',
  2: '字母/修饰键',
  3: '上下渐变',
  4: '左右渐变',
  5: '呼吸',
  12: '彩虹循环',
  13: '左右循环',
  24: '雨滴',
  30: '数字雨',
};

export const Pane: React.FC = () => {
  const {t} = useTranslation();
  const dispatch = useAppDispatch();
  const definition = useAppSelector(getSelectedDefinition);
  const commands = useAppSelector(getCustomCommands) as Record<string, number[]>;
  const menuData = useAppSelector(getSelectedCustomMenuData);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{
    error: boolean;
    text: string;
  } | null>(null);

  if (!definition) {
    return null;
  }

  const currentMenu = (menuData || {}) as Record<string, number[]>;
  const stripEffect = currentMenu[STRIP.effect]?.[0];
  const matrixEffect = currentMenu[MATRIX.effect]?.[0];

  const applyPreset = async (preset: Preset) => {
    const available = preset.entries.filter(([name]) => commands[name]);
    if (available.length === 0) {
      setMessage({error: true, text: t('当前键盘没有可用的 RGB 灯效控制')});
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      for (const [name, values] of available) {
        await (dispatch(
          updateCustomMenuValue(name, ...commands[name], ...values),
        ) as unknown as Promise<void>);
        await new Promise((resolve) => setTimeout(resolve, 25));
      }
      setMessage({error: false, text: `已应用「${preset.name}」灯效`});
    } catch (err) {
      setMessage({
        error: true,
        text: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <SpanOverflowCell>
      <PaneBase>
        <Container>
          <Heading>{t('Lighting Presets')}</Heading>
          <Sub>
            {t(
              '不用一项项调参数，点一下就能同时设置灯带和单键灯效。应用后仍可在 Lighting 里微调。',
            )}
          </Sub>
          <Current>
            {t('当前灯效')}：
            {stripEffect !== undefined
              ? `${t('灯带')} ${STRIP_EFFECT_NAMES[stripEffect] ?? stripEffect}`
              : `${t('灯带')} -`}
            {' · '}
            {matrixEffect !== undefined
              ? `${t('单键')} ${MATRIX_EFFECT_NAMES[matrixEffect] ?? matrixEffect}`
              : `${t('单键')} -`}
          </Current>
          <Grid>
            {PRESETS.map((preset) => (
              <Card
                key={preset.id}
                type="button"
                disabled={busy}
                onClick={() => void applyPreset(preset)}
              >
                <Swatch $color={preset.swatch} />
                <CardBody>
                  <CardTitle>{t(preset.name)}</CardTitle>
                  <CardDesc>{t(preset.description)}</CardDesc>
                </CardBody>
              </Card>
            ))}
          </Grid>
          {message ? (
            <Message $error={message.error}>{message.text}</Message>
          ) : null}
        </Container>
      </PaneBase>
    </SpanOverflowCell>
  );
};

export const Icon = () => <FontAwesomeIcon icon={faLightbulb} />;
export const Title = 'Lighting Presets';
