import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { Button } from '../Button';
import { CaielumIcons } from '../CaielumIcons';
import { ArrowLeft } from '../CaielumIcons/glyphs';
import { cx } from '../utils/cx';

export interface AppHeaderIcon {
  /** The glyph, such as `<MagnifyingGlass />`. */
  icon: ReactNode;
  /** The button's name for screen readers, such as "Search". Required: the icon has no text. */
  label: string;
  onClick?: () => void;
}

export interface AppHeaderAction {
  /** The Tertiary Button's text, one or two words. */
  label: ReactNode;
  onClick?: () => void;
}

export interface AppHeaderProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** The screen's title. It fills the space and ends in an ellipsis if it is too long. */
  title?: ReactNode;
  /** The title's heading element. It is the screen's main heading, so h1 unless the page has one. */
  titleAs?: 'h1' | 'h2' | 'div';
  /** The brand mark, in place of the title, on a root screen. It hides the back button. */
  logo?: ReactNode;
  /** Shows the back button and is called when it is pressed. Not shown with a logo. */
  onBack?: () => void;
  /** The back button's name for screen readers. */
  backLabel?: string;
  /** One text action, drawn as a Tertiary sm Button. */
  action?: AppHeaderAction;
  /** One or two trailing icon buttons. Two is the most; a third belongs in the menu. */
  icons?: [AppHeaderIcon] | [AppHeaderIcon, AppHeaderIcon];
  /** Lifts it on elevation e1, for when the page has scrolled under it. */
  elevated?: boolean;
  /** Keeps it at the top of the scrolling page. */
  sticky?: boolean;
}

/**
 * The bar across the top of a screen in the mobile app: back, the title, a text action and up to
 * two icons, or the logo on a root screen. The icons are 32 but tap as 44 by the header's 56.
 * The ref points to the <header>.
 */
export const AppHeader = forwardRef<HTMLElement, AppHeaderProps>(function AppHeader(
  {
    title,
    titleAs: Title = 'h1',
    logo,
    onBack,
    backLabel = 'Back',
    action,
    icons,
    elevated = false,
    sticky = false,
    className,
    ...props
  },
  ref,
) {
  const hasLogo = logo !== undefined && logo !== null && logo !== false;
  return (
    <header
      {...props}
      ref={ref}
      className={cx(
        'cai-app-header',
        elevated && 'cai-app-header--elevated',
        sticky && 'cai-app-header--sticky',
        className,
      )}
    >
      {!hasLogo && onBack && (
        <button
          type="button"
          className="cai-app-header__icon-button cai-app-header__back"
          aria-label={backLabel}
          onClick={onBack}
        >
          <CaielumIcons size="lg" glyph={<ArrowLeft />} />
        </button>
      )}
      {hasLogo ? (
        <div className="cai-app-header__logo">{logo}</div>
      ) : (
        <Title className="cai-app-header__title">{title}</Title>
      )}
      {(action || icons?.length) && (
        <div className="cai-app-header__actions">
          {action && (
            <Button intent="tertiary" size="sm" onClick={action.onClick}>
              {action.label}
            </Button>
          )}
          {icons?.map((item) => (
            <button
              key={item.label}
              type="button"
              className="cai-app-header__icon-button"
              aria-label={item.label}
              onClick={item.onClick}
            >
              <CaielumIcons size="lg" glyph={item.icon} />
            </button>
          ))}
        </div>
      )}
    </header>
  );
});
