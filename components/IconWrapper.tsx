
import React from 'react';
import { 
  Code, 
  Palette, 
  Cpu, 
  Globe, 
  Database, 
  Zap, 
  Wind, 
  Smartphone, 
  Camera, 
  Music, 
  Book, 
  Trophy,
  Rocket,
  Flame,
  Star,
  Search,
  ChevronRight,
  Lightbulb
} from 'lucide-react';

interface Props {
  name: string;
  className?: string;
}

const IconWrapper: React.FC<Props> = ({ name, className }) => {
  const icons: Record<string, any> = {
    code: Code,
    palette: Palette,
    cpu: Cpu,
    globe: Globe,
    database: Database,
    zap: Zap,
    wind: Wind,
    smartphone: Smartphone,
    camera: Camera,
    music: Music,
    book: Book,
    trophy: Trophy,
    rocket: Rocket,
    flame: Flame,
    star: Star,
    search: Search,
    chevron: ChevronRight,
    lightbulb: Lightbulb
  };

  const IconComponent = icons[name.toLowerCase()] || Globe;
  return <IconComponent className={className} />;
};

export default IconWrapper;
