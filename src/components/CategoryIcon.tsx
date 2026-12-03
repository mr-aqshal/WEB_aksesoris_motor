import React from 'react';
import {
  Droplets,
  BatteryCharging,
  Disc,
  Cog,
  CircleDot,
  Lightbulb,
  SlidersHorizontal,
  Shield,
  Luggage,
  Wrench,
} from 'lucide-react';
import type { CategoryIconKey } from '../types/store';

export const CategoryIcon: React.FC<{ iconKey: CategoryIconKey; className?: string }> = ({
  iconKey,
  className = 'w-5 h-5',
}) => {
  switch (iconKey) {
    case 'oil':
      return <Droplets className={className} />;
    case 'battery':
      return <BatteryCharging className={className} />;
    case 'brake':
      return <Disc className={className} />;
    case 'chain':
      return <Cog className={className} />;
    case 'tire':
      return <CircleDot className={className} />;
    case 'light':
      return <Lightbulb className={className} />;
    case 'mirror':
      return <SlidersHorizontal className={className} />;
    case 'body':
      return <Shield className={className} />;
    case 'touring':
      return <Luggage className={className} />;
    case 'tools':
      return <Wrench className={className} />;
  }
};
