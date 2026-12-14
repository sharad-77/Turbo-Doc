import { Zap } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@repo/ui/lib/utils';

interface BrandLogoProps {
  size?: 'sm' | 'default' | 'lg';
  showText?: boolean;
  href?: string;
  className?: string;
}

export function BrandLogo({ size = 'default', showText = true, href, className }: BrandLogoProps) {
  const sizeConfig = {
    sm: {
      box: 'w-7 h-7 rounded-lg',
      icon: 'w-3.5 h-3.5',
      text: 'text-sm font-semibold',
    },
    default: {
      box: 'w-8 h-8 lg:w-9 lg:h-9 rounded-xl',
      icon: 'w-4 h-4 lg:w-4.5 lg:h-4.5',
      text: 'text-base lg:text-lg font-bold',
    },
    lg: {
      box: 'w-10 h-10 rounded-xl',
      icon: 'w-5 h-5',
      text: 'text-xl font-bold',
    },
  }[size];

  const content = (
    <div className={cn('inline-flex items-center gap-2.5 group select-none', className)}>
      <div className="relative shrink-0">
        <div
          className={cn(
            'bg-primary flex items-center justify-center text-primary-foreground shadow-xs transition-transform duration-200 ease-out group-hover:scale-105 active:scale-95',
            sizeConfig.box
          )}
        >
          <Zap className={cn('fill-current', sizeConfig.icon)} />
        </div>
      </div>
      {showText && (
        <span
          className={cn(
            'font-space-grotesk tracking-tight text-foreground transition-colors group-hover:text-primary',
            sizeConfig.text
          )}
        >
          TurboDoc
        </span>
      )}
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
      >
        {content}
      </Link>
    );
  }

  return content;
}
