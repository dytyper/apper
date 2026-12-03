import type { GlobalState } from '../types';

import { getIsChatHidden, getIsHiddenChatsFolder } from '../helpers/hiddenChats';

export function selectHiddenChatsFolder<T extends GlobalState>(global: T) {
  return Object.values(global.chatFolders.byId).find(getIsHiddenChatsFolder);
}

export function selectIsChatHidden<T extends GlobalState>(global: T, chatId: string) {
  return getIsChatHidden(selectHiddenChatsFolder(global), chatId);
}
