interface BrandLogoProps { variant?: 'inline' | 'stacked' | 'splash'; size?: 'sm' | 'md' | 'lg'; className?: string }

export function HealthTakeMark({ className = 'h-10 w-10' }: { className?: string }) {
  return <svg viewBox="0 0 100 100" className={className} role="img" aria-label="Healthtake">
    <path d="M17 18c0-6 10-6 10 0v25h24V18c0-6 10-6 10 0v53c0 6-10 6-10 0V55H27v16c0 6-10 6-10 0V18Z" fill="#ff7417" />
    <path d="M48 30c0-5 4-8 9-8h34c7 0 7 12 0 12h-9v43c0 7-14 7-14 0V34H48V30Z" fill="#00b96b" />
  </svg>;
}

export function BrandLogo({ variant = 'inline', size = 'md', className = '' }: BrandLogoProps) {
  const text = size === 'lg' ? 'text-4xl' : size === 'sm' ? 'text-lg' : 'text-[22px]';
  if (variant === 'splash') return <div className={`flex flex-col items-center gap-4 ${className}`}><HealthTakeMark className="h-28 w-28 drop-shadow-lg" /><span className="text-4xl tracking-[-.055em]"><b>Health</b><span className="font-normal">take</span></span></div>;
  if (variant === 'stacked') return <div className={`flex items-center gap-3 ${className}`}><HealthTakeMark className="h-16 w-16 drop-shadow-md" /><span className={`${text} tracking-[-.055em]`}><b>Health</b><span className="font-normal">take</span></span></div>;
  return <span className={`inline-flex items-center gap-2 select-none ${className}`}><HealthTakeMark className={size === 'sm' ? 'h-7 w-7' : 'h-8 w-8'} /><span className={`${text} tracking-[-.055em]`}><b>Health</b><span className="font-normal">take</span></span></span>;
}
