'use client';
import { Show, ClerkLoaded, ClerkLoading } from '@clerk/nextjs';
import { UserAvatar } from './user-avatar.client';
import { SignInAvatar } from './sign-in-avatar.client';

export const UserMenu = (props: { className?: string }) => {
  return (
    <div className={props.className}>
      <ClerkLoaded>
        <Show when='signed-in'>
          <UserAvatar />
        </Show>
        <Show when='signed-out'>
          <SignInAvatar />
        </Show>
      </ClerkLoaded>
      <ClerkLoading>
        <div>Loading...</div>
      </ClerkLoading>
    </div>
  );
};
