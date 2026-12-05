import {FC, useMemo, useState} from 'react';
import styled from 'styled-components';
import {faBolt, faCheck, faPenToSquare} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {CenterPane} from '../pane';
import {SpanOverflowCell} from '../grid';
import {useAppDispatch, useAppSelector} from '../../../store/hooks';
import {getSelectedConnectedDevice} from '../../../store/devicesSlice';
import {
  getExpressions,
  getMacroCount,
  saveMacros,
} from '../../../store/macrosSlice';
import {useTranslation} from 'react-i18next';

type MacroTemplate = {
  name: string;
  description: string;
  expression: string;
};

const TEMPLATES: MacroTemplate[] = [
  {name: 'Copy', description: 'Ctrl + C', expression: '{KC_LCTL,KC_C}'},
  {name: 'Paste', description: 'Ctrl + V', expression: '{KC_LCTL,KC_V}'},
  {name: 'Cut', description: 'Ctrl + X', expression: '{KC_LCTL,KC_X}'},
  {name: 'Undo', description: 'Ctrl + Z', expression: '{KC_LCTL,KC_Z}'},
  {name: 'Select all', description: 'Ctrl + A', expression: '{KC_LCTL,KC_A}'},
  {name: 'Save', description: 'Ctrl + S', expression: '{KC_LCTL,KC_S}'},
  {
    name: 'Switch window',
    description: 'Alt + Tab',
    expression: '{KC_LALT,KC_TAB}',
  },
  {
    name: 'Close window',
    description: 'Alt + F4',
    expression: '{KC_LALT,KC_F4}',
  },
  {
    name: 'Screenshot',
    description: 'Win + Shift + S',
    expression: '{KC_LGUI,KC_LSFT,KC_S}',
  },
  {name: 'Lock screen', description: 'Win + L', expression: '{KC_LGUI,KC_L}'},
  {
    name: 'Browser back',
    description: 'Alt + Left',
    expression: '{KC_LALT,KC_LEFT}',
  },
  {
    name: 'File Explorer',
    description: 'Win + E',
    expression: '{KC_LGUI,KC_E}',
  },
  {
    name: 'New terminal',
    description: 'Ctrl + Alt + T',
    expression: '{KC_LCTL,KC_LALT,KC_T}',
  },
  {
    name: 'Task Manager',
    description: 'Ctrl + Shift + Esc',
    expression: '{KC_LCTL,KC_LSFT,KC_ESC}',
  },
  {
    name: 'Paste as plain text',
    description: 'Ctrl + Shift + V',
    expression: '{KC_LCTL,KC_LSFT,KC_V}',
  },
  {
    name: 'Type email',
    description: 'Text snippet example',
    expression: 'hello@example.com',
  },
];

const PaneBase = styled(CenterPane)`
  height: 100%;
  background: transparent;
  overflow: auto;
`;

const Container = styled.div`
  width: 100%;
  max-width: 860px;
  margin: 0 auto;
  padding: 28px 32px 48px;
  display: flex;
  flex-direction: column;
  gap: 18px;
`;

const Header = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
`;

const Heading = styled.h2`
  margin: 0;
  font-size: 22px;
  font-weight: 600;
  color: var(--color_label-highlighted);
`;

const Subtitle = styled.p`
  margin: 6px 0 0;
  font-size: 13px;
  line-height: 1.6;
  color: var(--color_label);
`;

const IconBadge = styled.div`
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--ui_accent-contrast);
  background: var(--ui_accent);
  flex: 0 0 auto;
`;

const SectionTitle = styled.div`
  font-size: 13px;
  font-weight: 600;
  color: var(--color_label);
  margin-bottom: 8px;
`;

const SlotGrid = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const SlotButton = styled.button<{$selected: boolean}>`
  min-width: 46px;
  height: 34px;
  padding: 0 12px;
  border-radius: 10px;
  border: 1px solid
    ${(p) => (p.$selected ? 'var(--ui_accent)' : 'var(--ui_border)')};
  background: ${(p) =>
    p.$selected ? 'var(--ui_accent)' : 'var(--ui_control-bg)'};
  box-shadow: var(--ui_control-shadow);
  color: ${(p) =>
    p.$selected ? 'var(--ui_accent-contrast)' : 'var(--ui_text)'};
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  outline: none;

  &:hover {
    border-color: var(--ui_text);
  }

  &:focus-visible {
    box-shadow: 0 0 0 3px var(--ui_accent-soft);
  }
`;

const CardGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 10px;
`;

const TemplateCard = styled.button<{$selected: boolean}>`
  text-align: left;
  padding: 14px 16px;
  border-radius: 14px;
  border: 1px solid
    ${(p) => (p.$selected ? 'var(--ui_accent)' : 'var(--ui_border)')};
  background: ${(p) =>
    p.$selected ? 'var(--ui_accent-soft)' : 'var(--ui_control-bg)'};
  box-shadow: var(--ui_control-shadow);
  color: var(--ui_text);
  cursor: pointer;
  outline: none;
  display: flex;
  flex-direction: column;
  gap: 4px;
  transition:
    border-color 0.15s ease,
    transform 0.15s ease;

  &:hover {
    border-color: var(--ui_text);
    transform: translateY(-1px);
  }

  &:focus-visible {
    box-shadow: 0 0 0 3px var(--ui_accent-soft);
  }
`;

const TemplateName = styled.span`
  font-size: 14px;
  font-weight: 600;
  color: var(--color_label-highlighted);
`;

const TemplateDesc = styled.span`
  font-size: 12px;
  color: var(--color_label);
`;

const Code = styled.code`
  margin-top: 4px;
  font-size: 11px;
  color: var(--color_accent);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Footer = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding-top: 6px;
`;

const Hint = styled.div`
  font-size: 12px;
  line-height: 1.6;
  color: var(--color_label);
`;

const ApplyButton = styled.button<{disabled: boolean}>`
  height: 38px;
  padding: 0 20px;
  border: none;
  border-radius: 10px;
  background: ${(p) => (p.disabled ? 'var(--bg_icon)' : 'var(--color_accent)')};
  color: ${(p) =>
    p.disabled ? 'var(--color_label)' : 'var(--color_inside-accent)'};
  font-size: 13px;
  font-weight: 700;
  cursor: ${(p) => (p.disabled ? 'not-allowed' : 'pointer')};
  display: inline-flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
`;

const Status = styled.div`
  font-size: 12px;
  color: var(--color_accent);
`;

export const Pane: FC = () => {
  const {t} = useTranslation();
  const dispatch = useAppDispatch();
  const device = useAppSelector(getSelectedConnectedDevice);
  const expressions = useAppSelector(getExpressions);
  const macroCount = useAppSelector(getMacroCount);
  const [selectedSlot, setSelectedSlot] = useState(0);
  const [selectedTemplate, setSelectedTemplate] = useState(0);
  const [status, setStatus] = useState('');

  const slots = useMemo(
    () => Array.from({length: Math.max(macroCount, 0)}, (_, i) => i),
    [macroCount],
  );

  const template = TEMPLATES[selectedTemplate];
  const disabled = !device || macroCount === 0 || !template;

  const apply = async () => {
    if (!device || !template) {
      return;
    }
    const macros = Array.from(
      {length: macroCount},
      (_, i) => expressions[i] ?? '',
    );
    macros[selectedSlot] = template.expression;
    setStatus(`Writing to M${selectedSlot}...`);
    try {
      await (dispatch(saveMacros(device, macros)) as unknown as Promise<void>);
      setStatus(`Written to M${selectedSlot}: ${template.name}`);
    } catch (err) {
      setStatus(
        `Write failed: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  };

  return (
    <SpanOverflowCell>
      <PaneBase>
        <Container>
          <Header>
            <div>
              <Heading>{t('Macro templates')}</Heading>
              <Subtitle>
                {t(
                  'Pick a slot and a ready-made macro, then write it to the keyboard. You can still edit it in the Macros pane.',
                )}
              </Subtitle>
            </div>
            <IconBadge>
              <FontAwesomeIcon icon={faBolt} size="lg" />
            </IconBadge>
          </Header>

          <div>
            <SectionTitle>{t('Target macro slot')}</SectionTitle>
            <SlotGrid>
              {slots.map((slot) => (
                <SlotButton
                  key={slot}
                  $selected={slot === selectedSlot}
                  onClick={() => setSelectedSlot(slot)}
                  type="button"
                >
                  M{slot}
                </SlotButton>
              ))}
            </SlotGrid>
          </div>

          <div>
            <SectionTitle>{t('Choose a template')}</SectionTitle>
            <CardGrid>
              {TEMPLATES.map((item, index) => (
                <TemplateCard
                  key={item.name}
                  $selected={index === selectedTemplate}
                  onClick={() => setSelectedTemplate(index)}
                  type="button"
                >
                  <TemplateName>{t(item.name)}</TemplateName>
                  <TemplateDesc>{item.description}</TemplateDesc>
                  <Code>{item.expression}</Code>
                </TemplateCard>
              ))}
            </CardGrid>
          </div>

          <Footer>
            <Hint>
              {t(
                'Writing overwrites the selected macro slot. The macro takes effect after you assign it to a key in Keymap.',
              )}
            </Hint>
            <ApplyButton
              type="button"
              disabled={disabled}
              onClick={() => void apply()}
            >
              <FontAwesomeIcon icon={faPenToSquare} />
              {t('Write to')} M{selectedSlot}
            </ApplyButton>
          </Footer>
          {status ? (
            <Status>
              <FontAwesomeIcon icon={faCheck} style={{marginRight: 6}} />
              {status}
            </Status>
          ) : null}
        </Container>
      </PaneBase>
    </SpanOverflowCell>
  );
};

export const Icon = () => <FontAwesomeIcon icon={faBolt} />;
export const Title = 'Macro templates';
