import { forwardRef, useState, type HTMLAttributes } from 'react';
import { cx } from '../utils/cx';

export type AvatarSize = 'sm' | 'md' | 'lg';

export interface AvatarProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** The person's full name. It is the avatar's label, and the initials come from it. */
  name: string;
  /** Two letters to show instead of the ones taken from the name. Only the first two are used. */
  initials?: string;
  /** A photo of the person. It covers the initials, which show while it loads or if it fails. */
  src?: string;
  /** 32, 40 or 56. */
  size?: AvatarSize;
  /** The name is written beside the avatar, so screen readers skip the avatar. */
  decorative?: boolean;
}

/**
 * The first letter of the first and last words of a name, in capitals: "Sanket Patil" is "SP"
 * and "Asha" is "A". Punctuation before a letter is skipped.
 */
export function initialsOf(name: string): string {
  const letters = name
    .split(/\s+/)
    .map((word) => word.match(/[\p{L}\p{N}]/u)?.[0])
    .filter((letter): letter is string => Boolean(letter));
  const picked = letters.length > 1 ? [letters[0], letters[letters.length - 1]] : letters;
  return picked.join('').toLocaleUpperCase();
}

/**
 * A person, as a photo or their initials on a sky tint. It is a picture, not a control: to open a
 * profile, put it inside the Link or Button that does. The ref points to the avatar.
 */
export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
  { name, initials, src, size = 'sm', decorative = false, className, ...props },
  ref,
) {
  // The photo that failed, so a new src gets its own try. Removing it takes the browser's
  // broken-image icon with it, and the initials show.
  const [failed, setFailed] = useState<string | null>(null);
  const shown = Array.from(initials ?? initialsOf(name))
    .slice(0, 2)
    .join('');

  return (
    <span
      {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': name })}
      {...props}
      ref={ref}
      className={cx('cai-avatar', size !== 'sm' && `cai-avatar--${size}`, className)}
    >
      <span className="cai-avatar__initials" aria-hidden="true">
        {shown}
      </span>
      {src && failed !== src && (
        <img
          // A photo that failed before React was listening, as one rendered on the server can, is
          // complete with no width.
          ref={(img) => {
            if (img?.complete && img.naturalWidth === 0) setFailed(src);
          }}
          className="cai-avatar__image"
          src={src}
          alt=""
          onError={() => setFailed(src)}
        />
      )}
    </span>
  );
});
