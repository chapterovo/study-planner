import { type LucideIcon } from "lucide-react";

interface SettingsSectionProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  children: React.ReactNode;
}

export function SettingsSection({
  icon: Icon,
  title,
  description,
  children,
}: SettingsSectionProps) {
  return (
    <section className="rounded-2xl border border-gray-200/60 dark:border-gray-800/60 bg-white dark:bg-gray-900/50 p-6 shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <Icon className="w-5 h-5 text-gray-500 dark:text-gray-400" />
        <h2 className="text-base font-medium text-gray-900 dark:text-gray-100">
          {title}
        </h2>
      </div>
      {description && (
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          {description}
        </p>
      )}
      {children}
    </section>
  );
}
