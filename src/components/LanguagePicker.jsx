import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';
import { languages } from '@/i18n';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export default function LanguagePicker() {
  const { t, i18n } = useTranslation();
  return (
    <Select value={i18n.language} onValueChange={code => i18n.changeLanguage(code)}>
      <SelectTrigger
        className="px-3 lg:w-auto lg:border-transparent lg:bg-transparent lg:shadow-none hover:bg-secondary"
        aria-label={t('language')}
      >
        <Globe size={16} aria-hidden="true" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end" className="z-[60]">
        {Object.entries(languages).map(([code, label]) => (
          <SelectItem key={code} value={code} lang={code}>{label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
