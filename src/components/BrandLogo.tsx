interface BrandLogoProps {
  variant?: 'inline' | 'stacked' | 'splash';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function BrandLogo({
  variant = 'inline',
  size = 'md',
  className = '',
}: BrandLogoProps) {
  if (variant === 'splash') {
    return (
      <div className={`select-none text-center leading-[0.95] tracking-tight ${className}`}>
        <div className="text-5xl font-light text-brand-ink sm:text-6xl">Health</div>
        <div className="text-5xl font-extrabold text-brand-ink sm:text-6xl">take</div>
      </div>
    );
  }

  if (variant === 'stacked') {
    const sizeCls =
      size === 'lg' ? 'text-4xl leading-[0.95]' : 'text-3xl leading-[0.95]';
    return (
      <div className={`select-none tracking-tight ${sizeCls} ${className}`}>
        <div className="font-light text-brand-ink">Health</div>
        <div className="font-bold text-brand-primary">take</div>
      </div>
    );
  }

  const inlineSize =
    size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <span className={`inline-flex items-baseline select-none tracking-tight ${inlineSize} ${className}`}>
      <span className="font-extrabold text-brand-ink">Health</span>
      <span className="font-light text-brand-primary">take</span>
    </span>
  );
}
