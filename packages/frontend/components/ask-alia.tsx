import { useCallback, useMemo, useRef } from 'react';
import { GemieChatSheet, type GemieChatSheetRef } from '@gemies/sdk';
import { GemieAvatarIcon } from '@gemies/sdk/avatar';
import { Button } from '@oxy.so/bloom/button';
import { useAuth } from '@oxy.so/services/ui/client';
import i18n from '@/lib/i18n';

/**
 * The "Ask Gemies" button and the chat sheet it opens.
 *
 * Moovo's home is public, so the button is always there; pressing it signed out
 * opens the in-app Oxy sign-in dialog rather than a sheet that could not call
 * Gemies. The sheet itself is mounted only once the session can use the private
 * API.
 */
export function AskAlia() {
  const { canUsePrivateApi, signIn } = useAuth();
  const chatRef = useRef<GemieChatSheetRef>(null);

  const welcomeSuggestions = useMemo(
    () => [
      { id: 'send', text: i18n.t('alia.suggestion.send') },
      { id: 'track', text: i18n.t('alia.suggestion.track') },
      { id: 'price', text: i18n.t('alia.suggestion.price') },
    ],
    [],
  );

  const handleAskAlia = useCallback(() => {
    if (canUsePrivateApi) chatRef.current?.present();
    else void signIn();
  }, [canUsePrivateApi, signIn]);

  return (
    <>
      <Button size="sm" appearance="outline" leadingIcon={GemieAvatarIcon} onPress={handleAskAlia}>
        {i18n.t('alia.ask')}
      </Button>
      {canUsePrivateApi && (
        <GemieChatSheet
          ref={chatRef}
          clientContext={i18n.t('alia.clientContext')}
          welcomeSuggestions={welcomeSuggestions}
        />
      )}
    </>
  );
}
