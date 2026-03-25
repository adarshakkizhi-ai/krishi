import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

interface PresetInputProps {
  value: string;
  onChange: (value: string) => void;
  presets: string[];
  placeholder?: string;
  className?: string;
}

export const PresetInput = ({ value, onChange, presets, placeholder, className }: PresetInputProps) => {
  const handlePresetClick = (preset: string) => {
    if (value === preset) {
      onChange('');
    } else if (value && !presets.includes(value)) {
      // User typed custom text, append preset
      onChange(`${value}, ${preset}`);
    } else {
      onChange(preset);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {presets.map((preset) => (
          <Badge
            key={preset}
            variant={value === preset ? 'default' : 'outline'}
            className={`cursor-pointer text-xs py-1 px-2.5 transition-all ${
              value === preset
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'hover:bg-primary/10 border-border'
            }`}
            onClick={() => handlePresetClick(preset)}
          >
            {preset}
          </Badge>
        ))}
      </div>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder || 'Or type custom...'}
        className={className || 'h-11'}
      />
    </div>
  );
};
