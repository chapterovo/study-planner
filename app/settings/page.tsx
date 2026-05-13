"use client";

import { useState, useRef } from "react";
import {
  Palette,
  Key,
  ShieldAlert,
  Database,
  Bot,
  Download,
  Upload,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { SettingsSection } from "@/components/settings-section";
import { useTheme, type Theme } from "@/components/theme-provider";
import { exportBackup, importBackup, clearLocalData } from "@/lib/backup";
import { cn } from "@/lib/utils";

type Toast = { type: "success" | "error"; message: string } | null;

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [toast, setToast] = useState<Toast>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function showToast(type: "success" | "error", message: string) {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  }

  function handleExport() {
    try {
      exportBackup();
      showToast("success", "Backup exported successfully.");
    } catch {
      showToast("error", "Failed to export backup.");
    }
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";

    const confirmed = window.confirm(
      "Importing will overwrite your current local data. Continue?"
    );
    if (!confirmed) return;

    const result = await importBackup(file);
    if (result.valid) {
      showToast("success", `Imported ${result.data?.tasks.length ?? 0} tasks successfully.`);
    } else {
      showToast("error", result.error || "Import failed.");
    }
  }

  function handleClear() {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    clearLocalData();
    setConfirmClear(false);
    showToast("success", "Local data cleared.");
  }

  return (
    <div>
      <PageHeader
        title="Settings"
        description="Configure your preferences and integrations."
      />

      {toast && (
        <div
          className={cn(
            "mb-4 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm",
            toast.type === "success"
              ? "bg-green-50 dark:bg-green-950/30 border-green-200/60 dark:border-green-800/40 text-green-700 dark:text-green-300"
              : "bg-red-50 dark:bg-red-950/30 border-red-200/60 dark:border-red-800/40 text-red-700 dark:text-red-300"
          )}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          {toast.message}
        </div>
      )}

      <div className="space-y-6">
        <SettingsSection
          icon={Palette}
          title="Appearance"
          description="Theme preferences and display settings."
        >
          <div className="flex gap-3">
            <ThemeButton label="Light" value="light" current={theme} onSelect={setTheme} />
            <ThemeButton label="Dark" value="dark" current={theme} onSelect={setTheme} />
            <ThemeButton label="System" value="system" current={theme} onSelect={setTheme} />
          </div>
        </SettingsSection>

        <SettingsSection
          icon={Bot}
          title="AI Provider"
          description="AI Chat uses ZeoAPI, an OpenAI-compatible model gateway."
        >
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <span className="font-medium">Provider:</span>
              <span className="px-2 py-0.5 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-xs text-blue-700 dark:text-blue-300 font-medium">
                ZeoAPI
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <span className="font-medium">Base URL:</span>
              <code className="px-2 py-0.5 rounded-lg bg-gray-100 dark:bg-gray-800 text-xs font-mono">
                https://www.zeoapi.com/v1
              </code>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <span className="font-medium">API Key:</span>
              <span className="text-xs">Configured via server environment variable</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <span className="font-medium">Env var:</span>
              <code className="px-2 py-0.5 rounded-lg bg-gray-100 dark:bg-gray-800 text-xs font-mono">
                ZEOAPI_API_KEY
              </code>
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200/60 dark:border-gray-800/60 p-4">
            <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
              To enable AI Chat locally:
            </p>
            <ol className="text-xs text-gray-500 dark:text-gray-400 space-y-1 list-decimal list-inside">
              <li>Create <code className="font-mono bg-gray-100 dark:bg-gray-700 px-1 rounded">.env.local</code></li>
              <li>Add <code className="font-mono bg-gray-100 dark:bg-gray-700 px-1 rounded">ZEOAPI_API_KEY=your_key</code></li>
              <li>Optionally add <code className="font-mono bg-gray-100 dark:bg-gray-700 px-1 rounded">ZEOAPI_BASE_URL=https://www.zeoapi.com/v1</code></li>
              <li>Restart <code className="font-mono bg-gray-100 dark:bg-gray-700 px-1 rounded">npm run dev</code></li>
            </ol>
          </div>
        </SettingsSection>

        <SettingsSection
          icon={Key}
          title="API Keys"
          description="API key is managed via server-side environment variables."
        >
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <span className="font-medium">Status:</span>
              <span className="px-2 py-0.5 rounded-lg bg-gray-100 dark:bg-gray-800 text-xs">
                Server-side only
              </span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              The ZeoAPI key is read from <code className="font-mono bg-gray-100 dark:bg-gray-700 px-1 rounded">ZEOAPI_API_KEY</code> at runtime. It is never sent to the browser.
            </p>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-800/40 p-3">
            <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
            <p className="text-xs text-amber-700 dark:text-amber-300">
              API keys should be stored securely on the server side, such as in environment variables or a secure backend store. They should never be exposed directly in the browser.
            </p>
          </div>
        </SettingsSection>

        <SettingsSection
          icon={Database}
          title="Data Management"
          description="Export, import, or clear your local study data."
        >
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <span className="font-medium">Storage:</span>
              <span className="px-2 py-0.5 rounded-lg bg-gray-100 dark:bg-gray-800 text-xs">
                localStorage
              </span>
            </div>
            <p className="text-xs text-gray-400 dark:text-gray-500">
              Export your data as JSON for backup. Import a previous backup to restore. Clear removes all local data.
            </p>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                onClick={handleExport}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Export Data
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                Import Data
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleImport}
                className="hidden"
              />

              <button
                onClick={handleClear}
                onBlur={() => setConfirmClear(false)}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition-colors",
                  confirmClear
                    ? "border-red-400 bg-red-500 text-white hover:bg-red-600 dark:border-red-600 dark:bg-red-600 dark:hover:bg-red-700"
                    : "border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
                )}
              >
                <Trash2 className="w-3.5 h-3.5" />
                {confirmClear ? "Confirm Clear" : "Clear Local Data"}
              </button>
            </div>

            {confirmClear && (
              <p className="text-xs text-red-500 dark:text-red-400">
                This will permanently delete all tasks and chat data. Click again to confirm.
              </p>
            )}
          </div>
        </SettingsSection>
      </div>
    </div>
  );
}

function ThemeButton({
  label,
  value,
  current,
  onSelect,
}: {
  label: string;
  value: Theme;
  current: Theme;
  onSelect: (t: Theme) => void;
}) {
  const active = value === current;
  return (
    <button
      onClick={() => onSelect(value)}
      className={cn(
        "px-4 py-2 rounded-xl border text-sm font-medium transition-colors",
        active
          ? "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/50 dark:text-blue-300"
          : "border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-400 dark:hover:border-gray-600 dark:hover:bg-gray-800"
      )}
    >
      {label}
    </button>
  );
}
