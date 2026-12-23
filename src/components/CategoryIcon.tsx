import {
  Atom,
  BookOpen,
  Briefcase,
  Cog,
  Compass,
  Cpu,
  Film,
  Flame,
  Globe,
  HeartPulse,
  Home,
  Landmark,
  Leaf,
  Palette,
  PawPrint,
  Sparkles,
  Trophy,
  Utensils
} from 'lucide-react';
import type { LucideProps } from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<LucideProps>> = {
  Sparkles,
  PawPrint,
  Utensils,
  Atom,
  Cpu,
  Trophy,
  Film,
  Compass,
  Leaf,
  Landmark,
  BookOpen,
  HeartPulse,
  Briefcase,
  Palette,
  Home,
  Cog,
  Flame,
  Globe
};

export function CategoryIcon({ name, ...props }: { name: string } & LucideProps) {
  const Icon = ICON_MAP[name] ?? Sparkles;
  return <Icon {...props} />;
}
