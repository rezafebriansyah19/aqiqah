import { Link } from '../../i18n/navigation';
import styles from './Button.module.css';

export function Button({
  children,
  variant = 'gold',
  size = 'md',
  full = false,
  href,
  external = false,
  className = '',
  ...props
}) {
  const classes = [
    styles.btn,
    styles[variant] || styles.gold,
    styles[size] || styles.md,
    full ? styles.full : '',
    className,
  ].filter(Boolean).join(' ');

  if (href) {
    if (external || href.startsWith('http') || href.startsWith('#')) {
      return (
        <a
          href={href}
          className={classes}
          target={external ? '_blank' : undefined}
          rel={external ? 'noopener noreferrer' : undefined}
          {...props}
        >
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button type="button" className={classes} {...props}>
      {children}
    </button>
  );
}
