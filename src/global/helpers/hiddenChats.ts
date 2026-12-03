import type { ApiChatFolder } from '../../api/types';

// Hidden chats are the chats of the folder with this title, so the server syncs them across devices
export const HIDDEN_CHATS_FOLDER_TITLE = 'Скрытые';

export function getIsHiddenChatsFolder(folder?: ApiChatFolder) {
  return folder?.title.text === HIDDEN_CHATS_FOLDER_TITLE;
}

export function getIsChatHidden(hiddenChatsFolder: ApiChatFolder | undefined, chatId: string) {
  if (!hiddenChatsFolder) return false;

  // Pinned chats of a folder are not repeated among its included ones
  return hiddenChatsFolder.includedChatIds.includes(chatId)
    || Boolean(hiddenChatsFolder.pinnedChatIds?.includes(chatId));
}
