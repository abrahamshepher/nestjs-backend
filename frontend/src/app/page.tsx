'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { deleteUser, listUsers } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { User } from '@/lib/schemas';

export default function Home() {
  const router = useRouter();
  const { user, status, logout } = useAuth();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Send anonymous visitors to the login page.
  useEffect(() => {
    if (status === 'anon') router.replace('/login');
  }, [status, router]);

  const refresh = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      setUsers(await listUsers());
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Could not reach the API. Is the backend running?',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status === 'authed') void refresh();
  }, [status, refresh]);

  const onDelete = async (id: string) => {
    const previous = users;
    setUsers((prev) => prev.filter((u) => u.id !== id));
    try {
      await deleteUser(id);
    } catch {
      setUsers(previous); // revert on failure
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
      <header className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Signed in as {user?.email}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <Link
            href="/settings"
            className="text-sm text-zinc-500 hover:underline dark:text-zinc-400"
          >
            Notification settings →
          </Link>
          <button
            type="button"
            onClick={logout}
            className="text-sm text-zinc-500 hover:underline dark:text-zinc-400"
          >
            Sign out
          </button>
        </div>
      </header>

      <section className="flex flex-col gap-3">
        {loading ? (
          <p className="text-sm text-zinc-500">Loading…</p>
        ) : loadError ? (
          <p className="text-sm text-red-600 dark:text-red-400">{loadError}</p>
        ) : users.length === 0 ? (
          <p className="text-sm text-zinc-500">No users yet.</p>
        ) : (
          <ul className="divide-y divide-zinc-200 rounded-md border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {users.map((u) => (
              <li
                key={u.id}
                className="flex items-center justify-between gap-4 px-4 py-3"
              >
                <div className="flex flex-col">
                  <span className="text-sm font-medium">
                    {u.email}
                    {u.id === user?.id && (
                      <span className="ml-2 text-xs text-zinc-400">(you)</span>
                    )}
                  </span>
                  <span className="text-xs text-zinc-500">{u.id}</span>
                </div>
                <button
                  type="button"
                  onClick={() => onDelete(u.id)}
                  className="text-sm text-red-600 hover:underline dark:text-red-400"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
