import type { ApiChatFolder } from '../../api/types';
import type { GlobalState } from '../types';

import { unique } from '../../util/iteratees';
import memoized from '../../util/memoized';
import { getIsChatHidden } from '../helpers/hiddenChats';
import { selectHiddenChatsFolder } from './hiddenChats';

// Apper has no archive: stories hidden on the server and stories of hidden chats are listed among hidden chats
const splitPeerIds = memoized((active: string[], archived: string[], hiddenChatsFolder?: ApiChatFolder) => {
  const shownPeerIds = active.filter((peerId) => !getIsChatHidden(hiddenChatsFolder, peerId));
  const peerIdsOfHiddenChats = active.filter((peerId) => getIsChatHidden(hiddenChatsFolder, peerId));

  return {
    shownPeerIds: shownPeerIds.length === active.length ? active : shownPeerIds,
    hiddenPeerIds: peerIdsOfHiddenChats.length ? unique([...peerIdsOfHiddenChats, ...archived]) : archived,
  };
});

function selectStoryPeerIdsByVisibility<T extends GlobalState>(global: T) {
  const { active, archived } = global.stories.orderedPeerIds;

  return splitPeerIds(active, archived, selectHiddenChatsFolder(global));
}

export function selectStoryRibbonPeerIds<T extends GlobalState>(global: T, isHidden?: boolean) {
  const { shownPeerIds, hiddenPeerIds } = selectStoryPeerIdsByVisibility(global);

  return isHidden ? hiddenPeerIds : shownPeerIds;
}

export function selectAreStoriesHidden<T extends GlobalState>(global: T, peerId: string) {
  return selectStoryPeerIdsByVisibility(global).hiddenPeerIds.includes(peerId);
}
