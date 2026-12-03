import { memo, useEffect } from '../../lib/teact/teact';
import { withGlobal } from '../../global';

import type { FolderEditDispatch } from '../../hooks/reducers/useFoldersReducer';

import { selectHiddenChatsFolder } from '../../global/selectors/hiddenChats';

import useForumPanelRender from '../../hooks/useForumPanelRender';
import useHistoryBack from '../../hooks/useHistoryBack';
import useLang from '../../hooks/useLang';

import Button from '../ui/Button';
import ChatList from './main/ChatList';
import ForumPanel from './main/forum/ForumPanel';

import styles from './HiddenChats.module.scss';

type OwnProps = {
  isActive: boolean;
  isForumPanelOpen?: boolean;
  foldersDispatch: FolderEditDispatch;
  onReset: NoneToVoidFunction;
  onTopicSearch: NoneToVoidFunction;
};

type StateProps = {
  folderId?: number;
};

const HiddenChats = ({
  isActive,
  isForumPanelOpen,
  folderId,
  foldersDispatch,
  onReset,
  onTopicSearch,
}: OwnProps & StateProps) => {
  const lang = useLang();

  useHistoryBack({
    isActive,
    onBack: onReset,
  });

  // The folder is deleted with its last chat, leaving nothing to show
  useEffect(() => {
    if (isActive && folderId === undefined) onReset();
  }, [isActive, folderId, onReset]);

  const {
    shouldRenderForumPanel, handleForumPanelAnimationEnd,
    handleForumPanelAnimationStart, isAnimationStarted,
  } = useForumPanelRender(isForumPanelOpen);

  return (
    <div className={styles.root}>
      <div className="left-header">
        <Button
          round
          size="smaller"
          color="translucent"
          onClick={onReset}
          ariaLabel={lang('AriaBackToChatList')}
          iconName="arrow-left"
        />
        <h3>{lang('HiddenChats')}</h3>
      </div>
      <div className={styles.chatListWrapper}>
        {folderId !== undefined && (
          <ChatList
            folderType="folder"
            folderId={folderId}
            isActive={isActive}
            isForumPanelOpen={isForumPanelOpen && isAnimationStarted}
            foldersDispatch={foldersDispatch}
          />
        )}
      </div>
      {shouldRenderForumPanel && (
        <ForumPanel
          isOpen={isForumPanelOpen}
          onTopicSearch={onTopicSearch}
          onOpenAnimationStart={handleForumPanelAnimationStart}
          onCloseAnimationEnd={handleForumPanelAnimationEnd}
        />
      )}
    </div>
  );
};

export default memo(withGlobal<OwnProps>(
  (global): Complete<StateProps> => ({
    folderId: selectHiddenChatsFolder(global)?.id,
  }),
)(HiddenChats));
