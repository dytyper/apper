import type { ApiChatFolder } from '../../../api/types';

import { ARCHIVED_FOLDER_ID, MUTE_INDEFINITE_TIMESTAMP, UNMUTE_TIMESTAMP } from '../../../config';
import { getCurrentTabId } from '../../../util/establishMultitabRole';
import { callApi } from '../../../api/gramjs';
import { HIDDEN_CHATS_FOLDER_TITLE } from '../../helpers/hiddenChats';
import { getIsChatMuted } from '../../helpers/notifications';
import { addActionHandler, getActions, getGlobal } from '../../index';
import { selectChat, selectNotifyDefaults, selectNotifyException } from '../../selectors';
import { selectHiddenChatsFolder, selectIsChatHidden } from '../../selectors/hiddenChats';
import { selectCurrentLimit } from '../../selectors/limits';

// Chats muted by hiding are unmuted when shown again, while chats muted by the user stay muted
const MUTED_BY_HIDING_STORAGE_KEY = 'magic-chats-muted-by-hiding';

addActionHandler('hideChat', async (global, actions, payload): Promise<void> => {
  const { chatId, tabId = getCurrentTabId() } = payload;

  const chat = selectChat(global, chatId);
  if (!chat || selectIsChatHidden(global, chatId)) return;

  const folder = selectHiddenChatsFolder(global);
  let folderUpdate: ApiChatFolder;
  if (folder) {
    if (folder.includedChatIds.length >= selectCurrentLimit(global, 'dialogFiltersChats')) {
      actions.openLimitReachedModal({ limit: 'dialogFiltersChats', tabId });
      return;
    }

    folderUpdate = { ...folder, includedChatIds: [...folder.includedChatIds, chatId] };
  } else {
    const { byId, orderedIds } = global.chatFolders;
    if (Object.keys(byId).length >= selectCurrentLimit(global, 'dialogFilters')) {
      actions.openLimitReachedModal({ limit: 'dialogFilters', tabId });
      return;
    }

    folderUpdate = {
      id: Math.max(...(orderedIds || []), ARCHIVED_FOLDER_ID) + 1,
      title: { text: HIDDEN_CHATS_FOLDER_TITLE },
      includedChatIds: [chatId],
      excludedChatIds: [],
    };
  }

  await saveFolder(folderUpdate);

  global = getGlobal();
  if (!getIsChatMuted(chat, selectNotifyDefaults(global), selectNotifyException(global, chatId))) {
    actions.updateChatMutedState({ chatId, mutedUntil: MUTE_INDEFINITE_TIMESTAMP });
    updateMutedByHiding(chatId, true);
  }
});

addActionHandler('unhideChat', async (global, actions, payload): Promise<void> => {
  const { chatId } = payload;

  const folder = selectHiddenChatsFolder(global);
  if (!folder || !selectIsChatHidden(global, chatId)) return;

  const includedChatIds = folder.includedChatIds.filter((id) => id !== chatId);
  const pinnedChatIds = folder.pinnedChatIds?.filter((id) => id !== chatId);

  // The server rejects a folder without chats
  if (includedChatIds.length || pinnedChatIds?.length) {
    await saveFolder({ ...folder, includedChatIds, pinnedChatIds });
  } else {
    await callApi('deleteChatFolder', folder.id);
  }

  if (getMutedByHiding().includes(chatId)) {
    actions.updateChatMutedState({ chatId, mutedUntil: UNMUTE_TIMESTAMP });
    updateMutedByHiding(chatId, false);
  }
});

async function saveFolder(folder: ApiChatFolder) {
  await callApi('editChatFolder', { id: folder.id, folderUpdate: folder });

  // The update sent by `editChatFolder` is throttled, while the chat list must change at once
  getActions().apiUpdate({ '@type': 'updateChatFolder', id: folder.id, folder });
}

function getMutedByHiding(): string[] {
  return JSON.parse(localStorage.getItem(MUTED_BY_HIDING_STORAGE_KEY) || '[]');
}

function updateMutedByHiding(chatId: string, isMuted: boolean) {
  const chatIds = getMutedByHiding().filter((id) => id !== chatId);
  if (isMuted) chatIds.push(chatId);

  localStorage.setItem(MUTED_BY_HIDING_STORAGE_KEY, JSON.stringify(chatIds));
}
