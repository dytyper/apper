import { memo, useMemo } from '../../../lib/teact/teact';
import { getActions, withGlobal } from '../../../global';

import type { ApiUser } from '../../../api/types';
import type { GlobalState } from '../../../global/types';
import type { ThemeKey } from '../../../types';
import { LeftColumnContent, SettingsScreens } from '../../../types';

import {
  BETA_CHANGELOG_URL,
  IS_BETA,
  IS_TEST,
  PRODUCTION_HOSTNAME,
  WEB_VERSION_BASE,
} from '../../../config';
import {
  selectOldWalletBotId, selectTabState, selectTheme, selectUser,
} from '../../../global/selectors';
import { selectHiddenChatsFolder } from '../../../global/selectors/hiddenChats';
import { selectPremiumLimit } from '../../../global/selectors/limits';
import { selectStoryRibbonPeerIds } from '../../../global/selectors/storyRibbon';
import { IS_MULTIACCOUNT_SUPPORTED, IS_TAURI } from '../../../util/browser/globalEnvironment';
import { getPromptInstall } from '../../../util/installPrompt';
import { switchPermanentWebVersion } from '../../../util/permanentWebVersion';
import { getSystemTheme } from '../../../util/systemTheme';

import useFlag from '../../../hooks/useFlag';
import useLang from '../../../hooks/useLang';
import useLastCallback from '../../../hooks/useLastCallback';

import AttachBotItem from '../../middle/composer/AttachBotItem';
import ConfirmDialog from '../../ui/ConfirmDialog';
import MenuItem from '../../ui/MenuItem';
import MenuSeparator from '../../ui/MenuSeparator';
import NestedMenuItem from '../../ui/NestedMenuItem';
import Switcher from '../../ui/Switcher';
import AccountMenuItems from './AccountMenuItems';

type OwnProps = {
  onSelectSettings: NoneToVoidFunction;
  onSelectContacts: NoneToVoidFunction;
  onSelectArchived: NoneToVoidFunction;
  onBotMenuOpened: NoneToVoidFunction;
  onBotMenuClosed: NoneToVoidFunction;
  onSwitchAccount: (url: string) => void;
  footer?: string;
};

type StateProps = {
  currentUser?: ApiUser;
  theme: ThemeKey;
  canInstall?: boolean;
  attachBots: GlobalState['attachMenu']['bots'];
  accountsTotalLimit: number;
  hasPasscode?: boolean;
  isWalletAvailable?: boolean;
  oldWalletBotId?: string;
  hasHiddenChats?: boolean;
} & Pick<GlobalState, 'currentUserId' | 'archiveSettings'>;

const LeftSideMenuItems = ({
  currentUserId,
  archiveSettings,
  theme,
  canInstall,
  attachBots,
  currentUser,
  accountsTotalLimit,
  hasPasscode,
  isWalletAvailable,
  oldWalletBotId,
  hasHiddenChats,
  onSelectArchived,
  onSelectContacts,
  onSelectSettings,
  onBotMenuOpened,
  onBotMenuClosed,
  onSwitchAccount,
  footer,
}: OwnProps & StateProps) => {
  const {
    setSharedSettingOption,
    openSettingsScreen,
    openWalletModal,
    openLeftColumnContent,
  } = getActions();
  const lang = useLang();
  const [isSwitchToWebKDialogOpen, openSwitchToWebKDialog, closeSwitchToWebKDialog] = useFlag();

  const withOtherVersions = !IS_TAURI && (window.location.hostname === PRODUCTION_HOSTNAME || IS_TEST);

  const bots = useMemo(() => Object.values(attachBots).filter((bot) => (
    bot.isForSideMenu && bot.id !== oldWalletBotId
  )), [attachBots, oldWalletBotId]);

  const handleOpenWallet = useLastCallback(() => {
    openWalletModal();
  });

  const handleSelectHiddenChats = useLastCallback(() => {
    openLeftColumnContent({ contentKey: LeftColumnContent.HiddenChats });
  });

  const handleDarkModeToggle = useLastCallback((e: React.SyntheticEvent<HTMLElement>) => {
    e.stopPropagation();
    const newTheme = theme === 'light' ? 'dark' : 'light';
    const shouldUseSystemTheme = newTheme === getSystemTheme();

    setSharedSettingOption({ theme: newTheme });
    setSharedSettingOption({ shouldUseSystemTheme });
  });

  const handleChangelogClick = useLastCallback(() => {
    window.open(BETA_CHANGELOG_URL, '_blank', 'noopener,noreferrer');
  });

  const handleSwitchToWebK = useLastCallback((e: React.SyntheticEvent<HTMLElement>) => {
    e.preventDefault();
    if (hasPasscode) {
      openSwitchToWebKDialog();
      return;
    }

    switchPermanentWebVersion('K');
  });

  const handleOpenPasscodeSettings = useLastCallback(() => {
    closeSwitchToWebKDialog();
    openSettingsScreen({ screen: SettingsScreens.PasscodeTurnOff });
  });

  return (
    <>
      {IS_MULTIACCOUNT_SUPPORTED && currentUser && (
        <>
          <AccountMenuItems
            currentUser={currentUser}
            totalLimit={accountsTotalLimit}
            onSelectCurrent={onSelectSettings}
            onSwitchAccount={onSwitchAccount}
          />
          <MenuSeparator />
        </>
      )}
      {hasHiddenChats && (
        <MenuItem
          icon="eye-crossed"
          onClick={handleSelectHiddenChats}
        >
          {lang('MenuHiddenChats')}
        </MenuItem>
      )}
      <MenuItem
        icon="group"
        onClick={onSelectContacts}
      >
        {lang('MenuContacts')}
      </MenuItem>
      {isWalletAvailable && (
        <MenuItem
          icon="gram-outline"
          onClick={handleOpenWallet}
        >
          {lang('WalletMenuItem')}
          <span className="menu-item-badge">{lang('New')}</span>
        </MenuItem>
      )}
      {bots.map((bot) => (
        <AttachBotItem
          bot={bot}
          theme={theme}
          isInSideMenu
          canShowNew
          onMenuOpened={onBotMenuOpened}
          onMenuClosed={onBotMenuClosed}
        />
      ))}
      <MenuItem
        icon="settings"
        onClick={onSelectSettings}
        testId="main-menu-settings"
      >
        {lang('MenuSettings')}
      </MenuItem>
      <MenuItem
        icon="darkmode"
        onClick={handleDarkModeToggle}
      >
        <span className="menu-item-name">{lang('MenuNightMode')}</span>
        <Switcher
          id="darkmode"
          label={lang(theme === 'dark' ? 'AriaMenuDisableNightMode' : 'AriaMenuEnableNightMode')}
          checked={theme === 'dark'}
          noAnimation
        />
      </MenuItem>
      {canInstall && (
        <MenuItem
          icon="install"
          onClick={getPromptInstall()}
        >
          {lang('MenuInstallApp')}
        </MenuItem>
      )}
      {(IS_BETA || withOtherVersions) && (
        <NestedMenuItem
          icon="more"
          footer={footer}
          submenu={(
            <>
              {IS_BETA && (
                <MenuItem
                  icon="permissions"
                  onClick={handleChangelogClick}
                >
                  {lang('MenuBetaChangelog')}
                </MenuItem>
              )}
              {withOtherVersions && (
                <MenuItem
                  icon="K"
                  isCharIcon
                  href={`${WEB_VERSION_BASE}k`}
                  onClick={handleSwitchToWebK}
                >
                  {lang('MenuSwitchToK')}
                </MenuItem>
              )}
            </>
          )}
        >
          {lang('MenuMore')}
        </NestedMenuItem>
      )}
      <ConfirmDialog
        isOpen={isSwitchToWebKDialogOpen}
        title={lang('MenuSwitchToK')}
        text={lang('PasscodeSwitchToKInfo')}
        confirmLabel={lang('Continue')}
        confirmHandler={handleOpenPasscodeSettings}
        onClose={closeSwitchToWebKDialog}
      />
    </>
  );
};

export default memo(withGlobal<OwnProps>(
  (global): Complete<StateProps> => {
    const tabState = selectTabState(global);
    const {
      currentUserId, archiveSettings,
    } = global;
    const attachBots = global.attachMenu.bots;

    return {
      currentUserId,
      currentUser: selectUser(global, currentUserId!),
      theme: selectTheme(global),
      canInstall: Boolean(tabState.canInstall),
      archiveSettings,
      attachBots,
      accountsTotalLimit: selectPremiumLimit(global, 'moreAccounts'),
      hasPasscode: global.passcode.hasPasscode,
      isWalletAvailable: Boolean(global.appConfig.isWalletAvailable),
      oldWalletBotId: selectOldWalletBotId(global),
      hasHiddenChats: Boolean(selectHiddenChatsFolder(global) || selectStoryRibbonPeerIds(global, true).length),
    };
  },
)(LeftSideMenuItems));
