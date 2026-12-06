import { Show, SignInButton, SignUpButton, SignOutButton } from '@clerk/nextjs';

export const SidebarLogin = (props: { className?: string }) => {
  return (
    <div className={props.className}>
      <Show when='signed-in'>
        <SignOutButton />
      </Show>
      <Show when='signed-out'>
        <SignInButton />
        <SignUpButton />
      </Show>
    </div>
  );
};
