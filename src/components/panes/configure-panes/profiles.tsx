import React, {useRef, useState} from 'react';
import {useStore} from 'react-redux';
import styled from 'styled-components';
import {
  faBookmark,
  faCheck,
  faDownload,
  faPen,
  faPlus,
  faTrashCan,
  faUpload,
} from '@fortawesome/free-solid-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {useTranslation} from 'react-i18next';
import {PrimaryAccentButton} from '../../inputs/accent-button';
import {CenterPane} from '../pane';
import {SpanOverflowCell} from '../grid';
import {useAppDispatch} from 'src/store/hooks';
import type {RootState} from 'src/store';
import {
  applyProfile,
  captureProfile,
  isKeyboardProfile,
  KeyboardProfile,
  loadActiveProfileId,
  loadProfiles,
  saveActiveProfileId,
  saveProfiles,
} from 'src/utils/profiles';

const PaneBase = styled(CenterPane)`
  height: 100%;
  overflow-y: auto;
  background: transparent;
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

const Header = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
`;

const HeaderText = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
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
  line-height: 1.5;
  color: var(--color_label);
`;

const Card = styled.div<{$active?: boolean}>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 14px 16px;
  border-radius: 14px;
  border: 1px solid
    ${(props) =>
      props.$active ? 'var(--ui_accent)' : 'var(--ui_border)'};
  background: ${(props) =>
    props.$active ? 'var(--ui_accent-soft)' : 'var(--ui_surface-2)'};
`;

const CardMain = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
`;

const CardTitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const CardTitle = styled.div`
  font-size: 0.98rem;
  font-weight: 600;
  color: var(--color_label-highlighted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const ActiveBadge = styled.span`
  font-size: 0.65rem;
  padding: 2px 7px;
  border-radius: 99px;
  background: var(--ui_accent);
  color: var(--ui_accent-contrast);
  font-weight: 700;
`;

const Meta = styled.div`
  font-size: 0.78rem;
  color: var(--color_label);
`;

const Actions = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
`;

const IconButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 32px;
  min-width: 32px;
  padding: 0 9px;
  border-radius: 9px;
  border: 1px solid var(--ui_border);
  background: var(--ui_control-bg);
  box-shadow: var(--ui_control-shadow);
  color: var(--ui_text);
  font-size: 0.78rem;
  cursor: pointer;
  transition: background 160ms ease, transform 160ms ease;

  &:hover {
    background: var(--ui_control-hover);
    transform: translateY(-1px);
  }

  &:disabled {
    opacity: 0.45;
    cursor: default;
  }
`;

const Empty = styled.div`
  padding: 28px 20px;
  border: 1px dashed var(--ui_border);
  border-radius: 14px;
  text-align: center;
  color: var(--color_label);
  font-size: 0.88rem;
  line-height: 1.6;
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

const formatDate = (value: string) => {
  try {
    return new Date(value).toLocaleString('zh-CN', {hour12: false});
  } catch (err) {
    return value;
  }
};

export const Pane: React.FC = () => {
  const {t} = useTranslation();
  const dispatch = useAppDispatch();
  const store = useStore<RootState>();
  const fileInput = useRef<HTMLInputElement | null>(null);
  const [profiles, setProfiles] = useState<KeyboardProfile[]>(() =>
    loadProfiles(),
  );
  const [activeId, setActiveId] = useState<string | null>(() =>
    loadActiveProfileId(),
  );
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{
    error: boolean;
    text: string;
  } | null>(null);

  const persist = (next: KeyboardProfile[], nextActiveId?: string | null) => {
    setProfiles(next);
    saveProfiles(next);
    if (nextActiveId !== undefined) {
      setActiveId(nextActiveId);
      saveActiveProfileId(nextActiveId);
    }
  };

  const handleSave = () => {
    const created = captureProfile(
      `方案 ${profiles.length + 1}`,
      store.getState(),
    );
    if (!created) {
      setMessage({error: true, text: t('请先连接键盘并读取配置')});
      return;
    }
    persist([created, ...profiles], created.id);
    setMessage({error: false, text: t('已保存当前配置')});
  };

  const handleApply = async (profile: KeyboardProfile) => {
    setBusy(true);
    setMessage(null);
    try {
      const result = await applyProfile(dispatch, store.getState, profile);
      persist(profiles, profile.id);
      const skipped = result.menusSkipped.length
        ? `，跳过 ${result.menusSkipped.length} 项未知设置`
        : '';
      setMessage({
        error: false,
        text: `已应用「${profile.name}」：${result.menusApplied} 项灯效/菜单设置${skipped}`,
      });
    } catch (err) {
      setMessage({
        error: true,
        text: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setBusy(false);
    }
  };

  const handleUpdate = (profile: KeyboardProfile) => {
    const updated = captureProfile(profile.name, store.getState(), profile);
    if (!updated) {
      setMessage({error: true, text: t('请先连接键盘并读取配置')});
      return;
    }
    persist(
      profiles.map((item) => (item.id === profile.id ? updated : item)),
      profile.id,
    );
    setMessage({error: false, text: `已更新「${profile.name}」`});
  };

  const handleRename = (profile: KeyboardProfile) => {
    const name = window.prompt(t('方案名称'), profile.name);
    if (name === null) {
      return;
    }
    const trimmed = name.trim();
    if (!trimmed) {
      return;
    }
    persist(
      profiles.map((item) =>
        item.id === profile.id
          ? {...item, name: trimmed, updatedAt: new Date().toISOString()}
          : item,
      ),
    );
  };

  const handleDelete = (profile: KeyboardProfile) => {
    if (!window.confirm(`删除「${profile.name}」？`)) {
      return;
    }
    const next = profiles.filter((item) => item.id !== profile.id);
    persist(next, activeId === profile.id ? null : undefined);
  };

  const handleExport = (profile: KeyboardProfile) => {
    const blob = new Blob([JSON.stringify(profile, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${profile.name || 'evo75-profile'}.evo75.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleImport = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!isKeyboardProfile(parsed)) {
        setMessage({error: true, text: t('无效的配置方案文件')});
        return;
      }
      const imported: KeyboardProfile = {
        ...parsed,
        id:
          typeof crypto !== 'undefined' && 'randomUUID' in crypto
            ? crypto.randomUUID()
            : `profile_${Date.now()}`,
        updatedAt: new Date().toISOString(),
      };
      persist([imported, ...profiles]);
      setMessage({error: false, text: `已导入「${imported.name}」`});
    } catch (err) {
      setMessage({error: true, text: t('读取配置方案失败')});
    }
  };

  return (
    <SpanOverflowCell>
      <PaneBase>
        <Container>
          <Header>
            <HeaderText>
              <Heading>{t('Profiles')}</Heading>
              <Sub>
                {t(
                  '把键位、宏和灯效保存成一套方案，换游戏或换工作场景时一键切换。',
                )}
              </Sub>
            </HeaderText>
            <div style={{display: 'flex', gap: 8, flexShrink: 0}}>
              <IconButton
                type="button"
                onClick={() => fileInput.current?.click()}
                disabled={busy}
              >
                <FontAwesomeIcon icon={faUpload} />
                {t('导入')}
              </IconButton>
              <PrimaryAccentButton onClick={handleSave} disabled={busy}>
                <FontAwesomeIcon icon={faPlus} style={{marginRight: 6}} />
                {t('保存当前配置')}
              </PrimaryAccentButton>
            </div>
          </Header>

          {message ? (
            <Message $error={message.error}>{message.text}</Message>
          ) : null}

          {profiles.length === 0 ? (
            <Empty>
              {t('还没有配置方案。连接键盘后点“保存当前配置”，即可创建第一套。')}
            </Empty>
          ) : (
            profiles.map((profile) => (
              <Card key={profile.id} $active={profile.id === activeId}>
                <CardMain>
                  <CardTitleRow>
                    <CardTitle>{profile.name}</CardTitle>
                    {profile.id === activeId ? (
                      <ActiveBadge>{t('当前')}</ActiveBadge>
                    ) : null}
                  </CardTitleRow>
                  <Meta>
                    {profile.definitionName} · {profile.layers.length}{' '}
                    {t('层')} · {profile.macros.length} {t('个宏')} ·{' '}
                    {formatDate(profile.updatedAt)}
                  </Meta>
                </CardMain>
                <Actions>
                  <IconButton
                    type="button"
                    onClick={() => handleApply(profile)}
                    disabled={busy}
                    title={t('应用这套方案')}
                    style={{
                      borderColor: 'var(--color_accent)',
                      color: 'var(--color_accent)',
                    }}
                  >
                    <FontAwesomeIcon icon={faCheck} />
                    {t('应用')}
                  </IconButton>
                  <IconButton
                    type="button"
                    onClick={() => handleUpdate(profile)}
                    disabled={busy}
                    title={t('用当前键盘状态覆盖这套方案')}
                  >
                    <FontAwesomeIcon icon={faBookmark} />
                    {t('覆盖')}
                  </IconButton>
                  <IconButton
                    type="button"
                    onClick={() => handleRename(profile)}
                    disabled={busy}
                    title={t('重命名')}
                  >
                    <FontAwesomeIcon icon={faPen} />
                  </IconButton>
                  <IconButton
                    type="button"
                    onClick={() => handleExport(profile)}
                    disabled={busy}
                    title={t('导出')}
                  >
                    <FontAwesomeIcon icon={faDownload} />
                  </IconButton>
                  <IconButton
                    type="button"
                    onClick={() => handleDelete(profile)}
                    disabled={busy}
                    title={t('删除')}
                  >
                    <FontAwesomeIcon icon={faTrashCan} />
                  </IconButton>
                </Actions>
              </Card>
            ))
          )}

          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            style={{display: 'none'}}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) {
                void handleImport(file);
              }
              event.target.value = '';
            }}
          />
        </Container>
      </PaneBase>
    </SpanOverflowCell>
  );
};

export const Icon = () => <FontAwesomeIcon icon={faBookmark} />;
export const Title = 'Profiles';
