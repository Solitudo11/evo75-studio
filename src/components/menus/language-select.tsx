import {FC, useMemo, useState} from 'react';
import {faLanguage} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import styled from 'styled-components';
import {useTranslation} from 'react-i18next';

const Container = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  flex: 0 0 auto;
`;

const Trigger = styled.button`
  width: 34px;
  height: 34px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--ui_border);
  border-radius: 10px;
  background: var(--ui_surface-2);
  color: var(--ui_muted);
  cursor: pointer;
  transition: all 0.18s ease;

  &:hover,
  &[aria-expanded='true'] {
    background: var(--ui_accent-soft);
    color: var(--ui_accent);
  }

  svg {
    width: 14px;
    height: 14px;
  }
`;

const LanguageList = styled.ul<{$show: boolean}>`
  padding: 6px;
  border: 1px solid var(--ui_border);
  width: 168px;
  border-radius: 14px;
  background: var(--ui_surface-solid);
  box-shadow: var(--ui_shadow);
  margin: 0;
  margin-top: 8px;
  top: 40px;
  right: 0;
  position: absolute;
  pointer-events: ${(props) => (props.$show ? 'all' : 'none')};
  transition: all 0.2s ease-out;
  z-index: 31;
  opacity: ${(props) => (props.$show ? 1 : 0)};
  overflow: hidden;
  transform: ${(props) =>
    props.$show ? 'translateY(0)' : 'translateY(-5px)'};
`;

const LanguageButton = styled.button<{$selected?: boolean}>`
  display: block;
  width: 100%;
  border: none;
  border-radius: 8px;
  background: ${(props) =>
    props.$selected ? 'var(--ui_accent-soft)' : 'transparent'};
  color: ${(props) =>
    props.$selected ? 'var(--ui_text)' : 'var(--ui_muted)'};
  cursor: pointer;
  text-align: left;
  font-size: 13px;
  padding: 8px 10px;

  &:hover {
    background: ${(props) =>
      props.$selected ? 'var(--ui_accent-soft)' : 'var(--ui_surface-2)'};
    color: var(--ui_text);
  }
`;

const ClickCover = styled.div`
  position: fixed;
  z-index: 30;
  pointer-events: all;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.35);
`;

const LanguageSelectors: React.FC<{
  show: boolean;
  onClickOut: () => void;
}> = (props) => {
  const langs = [
    {code: 'en', lang: 'English'},
    {code: 'zh', lang: '中文'},
    {code: 'ko', lang: '한국어'},
    {code: 'ja', lang: '日本語'},
    {code: 'es', lang: 'Español'},
    {code: 'de', lang: 'Deutsch'},
  ];
  const {i18n} = useTranslation();

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    props.onClickOut();
  };

  const selectLang = useMemo(() => {
    return i18n.resolvedLanguage
      ? i18n.resolvedLanguage
      : i18n.languages[i18n.languages.length - 1];
  }, [i18n.resolvedLanguage, i18n.languages]);

  return (
    <>
      {props.show && <ClickCover onClick={props.onClickOut} />}
      <LanguageList $show={props.show}>
        {langs.map(({lang, code}) => {
          return (
            <LanguageButton
              $selected={code === selectLang}
              key={code}
              onClick={() => changeLanguage(code)}
            >
              {lang}
            </LanguageButton>
          );
        })}
      </LanguageList>
    </>
  );
};

export const LanguageSelect: FC = () => {
  const {t} = useTranslation();
  const [showList, setShowList] = useState(false);

  return (
    <Container>
      <Trigger
        onClick={() => setShowList((show) => !show)}
        title={t('Language')}
        aria-label={t('Language')}
        aria-expanded={showList}
      >
        <FontAwesomeIcon icon={faLanguage} />
      </Trigger>
      <LanguageSelectors
        show={showList}
        onClickOut={() => setShowList(false)}
      />
    </Container>
  );
};
