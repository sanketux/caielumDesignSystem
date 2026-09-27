import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from 'react';
import { cx } from '../utils/cx';

export interface BreadcrumbItem {
  /** The page's name, as in its heading or shorter. */
  label: string;
  /** Where the level links to. The last item is the current page and needs none. */
  href?: string;
}

export interface BreadcrumbProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  /** The trail from the top level to the current page, which is last. */
  items: BreadcrumbItem[];
  /** Names the navigation region. */
  label?: string;
  /**
   * The most levels to show. A longer trail keeps the first level and the last `maxItems - 2`,
   * at least the current page, and puts a button between them that shows the rest.
   */
  maxItems?: number;
  /** `back`: a single link to the level above the current page, for narrow screens. */
  variant?: 'trail' | 'back';
}

/** How many levels, after the first, a trail of `count` hides to fit `maxItems`. */
const hiddenCount = (count: number, maxItems?: number) => {
  if (maxItems === undefined || count <= maxItems) return 0;
  const keepAfter = Math.max(1, Math.floor(maxItems) - 2);
  return Math.max(0, count - 1 - keepAfter);
};

/**
 * Where a page sits in the site: the pages above it, each a link, ending with the page itself.
 * The ref points to the <nav>.
 */
export const Breadcrumb = forwardRef<HTMLElement, BreadcrumbProps>(function Breadcrumb(
  { items, label = 'Breadcrumb', maxItems, variant = 'trail', className, ...props },
  ref,
) {
  const [expanded, setExpanded] = useState(false);
  // The ellipsis goes when pressed, so focus moves to the first level it showed.
  const firstShown = useRef<HTMLAnchorElement>(null);
  const pressed = useRef(false);
  useEffect(() => {
    if (expanded && pressed.current) firstShown.current?.focus();
  }, [expanded]);

  const nav = (children: ReactNode) => (
    <nav aria-label={label} {...props} ref={ref} className={cx('cai-breadcrumb', className)}>
      {children}
    </nav>
  );

  if (variant === 'back') {
    const parent = items[items.length - 2];
    if (!parent) return null;
    return nav(
      <a className="cai-breadcrumb__back" href={parent.href}>
        {parent.label}
      </a>,
    );
  }

  const last = items.length - 1;
  const hidden = expanded ? 0 : hiddenCount(items.length, maxItems);

  return nav(
    <ol className="cai-breadcrumb__list">
      {items.map((item, i) => (
        <Level
          key={i}
          item={item}
          current={i === last}
          hidden={i > 0 && i <= hidden}
          linkRef={i === 1 ? firstShown : undefined}
          before={
            i === 1 && hidden > 0 ? (
              <li className="cai-breadcrumb__item">
                <button
                  className="cai-breadcrumb__more"
                  type="button"
                  aria-label={`Show ${hidden} more ${hidden === 1 ? 'level' : 'levels'}`}
                  onClick={() => {
                    pressed.current = true;
                    setExpanded(true);
                  }}
                >
                  …
                </button>
              </li>
            ) : undefined
          }
        />
      ))}
    </ol>,
  );
});

function Level({
  item,
  current,
  hidden,
  linkRef,
  before,
}: {
  item: BreadcrumbItem;
  current: boolean;
  hidden: boolean;
  linkRef?: Ref<HTMLAnchorElement>;
  before?: ReactNode;
}) {
  return (
    <>
      {before}
      <li className="cai-breadcrumb__item" hidden={hidden || undefined}>
        {current ? (
          <span className="cai-breadcrumb__current" aria-current="page">
            {item.label}
          </span>
        ) : (
          <a className="cai-breadcrumb__link" href={item.href} ref={linkRef}>
            {item.label}
          </a>
        )}
      </li>
    </>
  );
}
