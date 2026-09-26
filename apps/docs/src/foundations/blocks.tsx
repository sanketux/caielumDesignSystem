// Documentation blocks that read the built token list, so pages never drift from the tokens.
import tokens from '@caielum/tokens/json';

export interface DocToken {
  name: string;
  cssVar: string | null;
  className: string | null;
  layer: string;
  type: string;
  value: unknown;
  reference: string | null;
  description: string | null;
  modes: Record<string, string> | null;
}

const all = tokens as DocToken[];

const byPrefix = (prefix: string) =>
  all.filter((t) => t.name === prefix || t.name.startsWith(`${prefix}.`));

const lastSegment = (name: string) => name.split('.').pop() ?? name;

function display(value: unknown): string {
  if (value && typeof value === 'object') {
    return Object.entries(value)
      .map(([k, v]) => `${k}: ${String(v)}`)
      .join(', ');
  }
  return String(value);
}

export function Swatch({ token }: { token: DocToken }) {
  return (
    <span
      className="docs-swatch"
      style={{ background: token.cssVar ? `var(${token.cssVar})` : String(token.value) }}
      aria-hidden="true"
    />
  );
}

/** A Brand colour ramp, lightest to darkest. */
export function ColourRamp({ ramp }: { ramp: string }) {
  const steps = byPrefix(`color.${ramp}`).filter((t) => t.type === 'color');
  return (
    <figure className="docs-ramp">
      <figcaption className="cai-text-label-lg-semibold">{ramp}</figcaption>
      <ol>
        {steps.map((t) => (
          <li key={t.name}>
            <Swatch token={t} />
            <span className="cai-text-label-sm-semibold">{lastSegment(t.name)}</span>
            <code>{String(t.value)}</code>
          </li>
        ))}
      </ol>
    </figure>
  );
}

/** Every token under a prefix, with its value, what it references and why it exists. */
export function TokenTable({ prefix }: { prefix: string }) {
  const rows = byPrefix(prefix);
  return (
    <div className="docs-table-wrap">
      <table className="docs-table">
        <thead>
          <tr>
            <th scope="col">Token</th>
            <th scope="col">Value</th>
            <th scope="col">References</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((t) => (
            <tr key={t.name}>
              <td>
                <code>{t.cssVar ?? `.${t.className}`}</code>
                {t.description ? <p className="docs-note">{t.description}</p> : null}
              </td>
              <td>
                <span className="docs-value">
                  {t.type === 'color' ? <Swatch token={t} /> : null}
                  <code>{display(t.value)}</code>
                </span>
                {t.modes ? (
                  <p className="docs-note">
                    Tablet {t.modes.tablet}, desktop {t.modes.desktop}
                  </p>
                ) : null}
              </td>
              <td>{t.reference ? <code>{t.reference}</code> : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Every text style, rendered with its own class. */
export function TypeScale({ group }: { group: string }) {
  const styles = byPrefix(`text.${group}`);
  return (
    // sb-unstyled opts out of the docs theme, which would otherwise override the text classes.
    <div className="docs-type-scale sb-unstyled">
      {styles.map((t) => {
        const v = t.value as Record<string, string | number>;
        return (
          <div key={t.name} className="docs-type-row">
            <div className={t.className ?? undefined}>Explore the Kerala backwaters</div>
            <div className="docs-type-meta">
              <code>.{t.className}</code>
              <span>
                {v.fontSize} / {v.lineHeight} · weight {v.fontWeight}
                {v.letterSpacing !== '0px' ? ` · tracking ${v.letterSpacing}` : ''}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Horizontal bars for a dimension scale such as spacing. */
export function SizeScale({ prefix }: { prefix: string }) {
  return (
    <ul className="docs-size-scale">
      {byPrefix(prefix).map((t) => (
        <li key={t.name}>
          <code>{t.cssVar}</code>
          <span className="docs-bar" style={{ width: `var(${t.cssVar})` }} aria-hidden="true" />
          <span>{String(t.value)}</span>
        </li>
      ))}
    </ul>
  );
}

/** Tiles that show a radius, shadow or gradient token applied to a surface. */
export function Tiles({
  prefix,
  names,
  property,
}: {
  prefix: string;
  /** Show only these tokens, in this order. */
  names?: string[];
  property: 'radius' | 'shadow' | 'gradient';
}) {
  const shown = names
    ? names.map((n) => byPrefix(prefix).find((t) => t.name === n)).filter((t) => t !== undefined)
    : byPrefix(prefix);
  return (
    <ul className="docs-tiles">
      {shown.map((t) => {
        const style =
          property === 'radius'
            ? { borderRadius: `var(${t.cssVar})` }
            : property === 'shadow'
              ? { boxShadow: `var(${t.cssVar})` }
              : { background: `var(${t.cssVar})` };
        return (
          <li key={t.name}>
            <span className={`docs-tile docs-tile--${property}`} style={style} aria-hidden="true" />
            <code>{t.cssVar}</code>
            {property === 'radius' ? <span>{String(t.value)}</span> : null}
            {t.description ? <span className="docs-note">{t.description}</span> : null}
          </li>
        );
      })}
    </ul>
  );
}
