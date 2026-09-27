import { forwardRef, useId, useState, type HTMLAttributes, type ReactNode } from 'react';
import { CaielumIcons } from '../CaielumIcons';
import { CaretDown } from '../CaielumIcons/glyphs';
import { cx } from '../utils/cx';

export interface AccordionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** The question or heading. It is the button that opens and closes the section. */
  title: ReactNode;
  /** The content shown when open. */
  children: ReactNode;
  /** Open, when you control it. Pair with onOpenChange. */
  open?: boolean;
  /** Open to start with, when the section keeps its own state. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The heading level of the title, to fit the page's outline. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}

/**
 * A collapsible section: a heading holding a button with aria-expanded, and the content it
 * opens. The content animates its height; with reduced motion it opens at once. The ref points
 * to the wrapper.
 */
export const Accordion = forwardRef<HTMLDivElement, AccordionProps>(function Accordion(
  {
    title,
    children,
    open,
    defaultOpen = false,
    onOpenChange,
    headingLevel = 3,
    id,
    className,
    ...props
  },
  ref,
) {
  const autoId = useId();
  const base = id ?? autoId;
  const [own, setOwn] = useState(defaultOpen);
  const controlled = open !== undefined;
  const expanded = controlled ? open : own;
  const Heading = `h${headingLevel}` as const;

  return (
    <div {...props} ref={ref} id={id} className={cx('cai-accordion', className)}>
      <Heading className="cai-accordion__heading">
        <button
          type="button"
          className="cai-accordion__trigger"
          id={`${base}-trigger`}
          aria-expanded={expanded}
          aria-controls={`${base}-panel`}
          onClick={() => {
            if (!controlled) setOwn(!expanded);
            onOpenChange?.(!expanded);
          }}
        >
          <span className="cai-accordion__title">{title}</span>
          <CaielumIcons size="sm" glyph={<CaretDown />} className="cai-accordion__caret" />
        </button>
      </Heading>
      <div
        className="cai-accordion__panel"
        id={`${base}-panel`}
        role="region"
        aria-labelledby={`${base}-trigger`}
      >
        <div className="cai-accordion__inner">
          <div className="cai-accordion__content">{children}</div>
        </div>
      </div>
    </div>
  );
});
