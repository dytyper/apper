import { memo, useEffect } from '../../lib/teact/teact';
import { withGlobal } from '../../global';

import type { FolderEditDispatch } from '../../hooks/reducers/useFoldersReducer';

import { selectHiddenChatsFolder } from '../../global/selectors/hiddenChats';
import { selectStoryRibbonPeerIds } from '../../global/selectors/storyRibbon';

import useForumPanelRender from '../../hooks/useForumPanelRender';
import useHistoryBack from '../../hooks/useHistoryBack';
import useLang from '../../hooks/useLang';

import StoryRibbon from '../story/StoryRibbon';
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
  hasHiddenStories: boolean;
};

const HiddenChats = ({
  isActive,
  isForumPanelOpen,
  folderId,
  hasHiddenStories,
  foldersDispatch,
  onReset,
  onTopicSearch,
}: OwnProps & StateProps) => {
  const lang = useLang();

  useHistoryBack({
    isActive,
    onBack: onReset,
  });

  // The folder is deleted with its last chat, leaving nothing to show once no hidden stories remain either
  useEffect(() => {
    if (isActive && folderId === undefined && !hasHiddenStories) onReset();
  }, [isActive, folderId, hasHiddenStories, onReset]);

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
      {hasHiddenStories && <StoryRibbon isArchived />}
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
    hasHiddenStories: Boolean(selectStoryRibbonPeerIds(global, true).length),
  }),
)(HiddenChats));
