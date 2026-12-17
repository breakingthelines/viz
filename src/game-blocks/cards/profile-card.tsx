import type { GameBlockComponentProps } from '../block-props';
import { BlockFrame, QuietLines } from '../skin/index';
import { Avatar } from './avatar';
import { countLabel } from './format';
import type { ProfileCardDataJson } from './types';

/**
 * A profile: the avatar, the name as the frame title, the @handle, and the
 * public counts the profile shows (followers, pieces). A count the profile
 * does not show is left out.
 */
export function ProfileCardBlock(props: GameBlockComponentProps<ProfileCardDataJson>) {
  const data = props.config.data ?? {};
  const name = props.config.title || data.displayName || '';
  const counts = [
    data.followerCount !== undefined ? countLabel(data.followerCount, 'follower', 'followers') : '',
    data.pieceCount !== undefined ? countLabel(data.pieceCount, 'piece', 'pieces') : '',
  ]
    .filter(Boolean)
    .join(' · ');
  return (
    <BlockFrame
      look="editorial"
      title={name}
      titleSlot={props.titleSlot}
      context=""
      subheading={props.config.subheading}
      titleArt={false}
      density={props.density}
      exportName={`btl-${data.handle || 'profile'}-profile`}
    >
      <div data-slot="profile-card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <Avatar src={data.avatarUrl} name={name} size={72} />
        <QuietLines lines={[data.handle ? `@${data.handle}` : '', counts]} />
      </div>
    </BlockFrame>
  );
}
