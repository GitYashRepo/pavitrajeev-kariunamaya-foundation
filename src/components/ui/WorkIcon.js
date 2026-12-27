import {
  Ambulance,
  Stethoscope,
  Utensils,
  Syringe,
  Home,
  Megaphone,
  Heart,
  ShieldCheck,
  Sparkles,
  HandHeart,
} from 'lucide-react';

const ICONS = {
  Ambulance,
  Stethoscope,
  Utensils,
  Syringe,
  Home,
  Megaphone,
  Heart,
  ShieldCheck,
  Sparkles,
  HandHeart,
};

export function WorkIcon({ name, className = 'h-5 w-5' }) {
  const Icon = ICONS[name] || Heart;
  return <Icon className={className} />;
}
