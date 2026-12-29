'use client';

import React, { FC, useCallback } from 'react';
import { deleteDialog } from '@gitroom/react/helpers/delete.dialog';
import { useFetch } from '@gitroom/helpers/utils/custom.fetch';
import { useVariables } from '@gitroom/react/helpers/variable.context';
import { setCookie } from '@gitroom/frontend/components/layout/layout.context';
import { useT } from '@gitroom/react/translation/get.transation.service.client';
export const LogoutComponent: FC<{ isShort?: boolean }> = ({ isShort }) => {
  const fetch = useFetch();
  const { isGeneral, isSecured } = useVariables();
  const t = useT();

  const logout = useCallback(async () => {
    if (
      await deleteDialog(
        t(
          'are_you_sure_you_want_to_logout',
          'Are you sure you want to logout?'
        ),
        t('yes_logout', 'Yes logout')
      )
    ) {
      // V9 Social: always ask the backend to log out. With NOT_SECURED the
      // login response stores `auth` twice: a Domain-scoped cookie from the
      // backend Set-Cookie and a host-only copy written by setCookie(). Only
      // the backend's Set-Cookie (matching Domain) can delete the first one,
      // so clearing the host-only copy alone left users signed in.
      try {
        await fetch('/user/logout', {
          method: 'POST',
        });
      } catch (e) {
        // still clear the client-side copies below
      }
      if (!isSecured) {
        setCookie('auth', '', -10);
        setCookie('showorg', '', -10);
        setCookie('impersonate', '', -10);
      }
      window.location.href = '/';
    }
  }, []);
  return (
    <>
      <div className="cursor-pointer" onClick={logout}>
        {isShort ? (
          'Logout'
        ) : (
          <span className="text-red-400">
            {t('logout_from', 'Logout from')}
            {isGeneral ? ' V9 Social' : ' Gitroom'}
          </span>
        )}
      </div>
    </>
  );
};
