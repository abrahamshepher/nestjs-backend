'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import {
  ApiError,
  getNotificationPreferences,
  updateNotificationPreferences,
} from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import {
  hasAtLeastOneChannel,
  NOTIFICATION_CATEGORIES,
  NOTIFICATION_CHANNELS,
  NotificationPreferences,
} from '@/lib/schemas';

export default function SettingsPage() {
  const router = useRouter();
  const { user, status } = useAuth();

  const [prefs, setPrefs] = useState<NotificationPreferences | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  // Send anonymous visitors to the login page.
  useEffect(() => {
    if (status === 'anon') router.replace('/login');
  }, [status, router]);

  const loadPrefs = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    setSaveError(null);
    setSaved(false);
    try {
      setPrefs(await getNotificationPreferences());
    } catch (err) {
      setPrefs(null);
      setLoadError(
        err instanceof Error ? err.message : 'Could not load preferences.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status === 'authed') void loadPrefs();
  }, [status, loadPrefs]);

  const toggle = (
    category: (typeof NOTIFICATION_CATEGORIES)[number]['key'],
    channel: (typeof NOTIFICATION_CHANNELS)[number]['key'],
  ) => {
    setSaved(false);
    setSaveError(null);
    setPrefs((prev) =>
      prev
        ? {
            ...prev,
            [category]: {
              ...prev[category],
              [channel]: !prev[category][channel],
            },
          }
        : prev,
    );
  };

  const allOff = prefs !== null && !hasAtLeastOneChannel(prefs);

  const onSave = async () => {
    if (!prefs || allOff) return;
    setSaving(true);
    setSaveError(null);
    setSaved(false);
    try {
      const updated = await updateNotificationPreferences(prefs);
      setPrefs(updated);
      setSaved(true);
    } catch (err) {
      setSaveError(
        err instanceof ApiError ? err.message : 'Could not save preferences.',
      );
    } finally {
      setSaving(false);
    }
  };

  if (status !== 'authed') {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-2xl items-center justify-center px-6">
        <p className="text-sm text-zinc-500">Loading…</p>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-8 px-6 py-16">
      <header className="flex flex-col gap-1">
        <Link
          href="/"
          className="text-sm text-zinc-500 hover:underline dark:text-zinc-400"
        >
          ← Back
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight">
          Notification preferences
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Choose how you&apos;d like to be notified, {user?.email}.
        </p>
      </header>

      {loading ? (
        <p className="text-sm text-zinc-500">Loading…</p>
      ) : loadError ? (
        <p className="text-sm text-red-600 dark:text-red-400">{loadError}</p>
      ) : !prefs ? (
        <p className="text-sm text-zinc-500">No preferences available.</p>
      ) : (
        <>
          <div className="overflow-hidden rounded-md border border-zinc-200 dark:border-zinc-800">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/50">
                  <th className="px-4 py-3 text-left font-medium">Category</th>
                  {NOTIFICATION_CHANNELS.map((ch) => (
                    <th
                      key={ch.key}
                      className="w-24 px-4 py-3 text-center font-medium"
                    >
                      {ch.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {NOTIFICATION_CATEGORIES.map((cat) => (
                  <tr key={cat.key}>
                    <td className="px-4 py-3">
                      <div className="flex flex-col">
                        <span className="font-medium">{cat.label}</span>
                        <span className="text-xs text-zinc-500">
                          {cat.description}
                        </span>
                      </div>
                    </td>
                    {NOTIFICATION_CHANNELS.map((ch) => (
                      <td key={ch.key} className="px-4 py-3 text-center">
                        <input
                          type="checkbox"
                          checked={prefs[cat.key][ch.key]}
                          onChange={() => toggle(cat.key, ch.key)}
                          aria-label={`${cat.label} – ${ch.label}`}
                          className="h-4 w-4 cursor-pointer accent-zinc-900 dark:accent-white"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {allOff && (
            <p className="text-sm text-amber-600 dark:text-amber-400">
              Keep at least one channel enabled — you can&apos;t turn off every
              notification.
            </p>
          )}
          {saveError && (
            <p className="text-sm text-red-600 dark:text-red-400">
              {saveError}
            </p>
          )}
          {saved && (
            <p className="text-sm text-green-600 dark:text-green-400">
              Preferences saved.
            </p>
          )}

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onSave}
              disabled={saving || allOff}
              className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-50 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              {saving ? 'Saving…' : 'Save preferences'}
            </button>
          </div>
        </>
      )}
    </main>
  );
}
