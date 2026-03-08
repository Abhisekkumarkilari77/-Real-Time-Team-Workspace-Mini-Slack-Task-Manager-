import { useDeferredValue, useEffect, useState, startTransition } from 'react';
import {
  BellIcon,
  MagnifyingGlassIcon,
  HashtagIcon,
  PlusIcon,
  PowerIcon,
  Squares2X2Icon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';
import { useWorkspaceStore } from '../store/workspaceStore';
import { useAuthStore } from '../store/authStore';
import ChatWindow from '../components/ChatWindow';

const TaskCard = ({ task, onMove }) => (
  <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
    <p className="text-sm font-semibold text-stone-900">{task.title}</p>
    {task.description ? (
      <p className="mt-1 text-xs leading-5 text-stone-600">{task.description}</p>
    ) : null}
    <div className="mt-3 flex items-center justify-between text-xs text-stone-500">
      <span>{task.status.replace('_', ' ')}</span>
      <select
        value={task.status}
        onChange={(e) => onMove(task._id, e.target.value)}
        className="rounded-lg border border-stone-200 bg-stone-50 px-2 py-1 text-xs text-stone-700 outline-none"
      >
        <option value="todo">Todo</option>
        <option value="in_progress">In progress</option>
        <option value="done">Done</option>
      </select>
    </div>
  </div>
);

const Workspace = () => {
  const { user, logout } = useAuthStore();
  const {
    workspaces,
    activeWorkspace,
    channels,
    activeChannel,
    tasks,
    notifications,
    searchResults,
    loading,
    saving,
    error,
    fetchWorkspaces,
    fetchNotifications,
    createWorkspace,
    createChannel,
    setActiveWorkspace,
    setActiveChannel,
    createTask,
    updateTaskStatus,
    searchWorkspace,
    clearSearch,
    clearError,
  } = useWorkspaceStore();

  const [workspaceForm, setWorkspaceForm] = useState({ name: '', description: '' });
  const [taskTitle, setTaskTitle] = useState('');
  const [searchText, setSearchText] = useState('');
  const deferredSearchText = useDeferredValue(searchText);

  useEffect(() => {
    fetchWorkspaces();
    fetchNotifications();
  }, [fetchWorkspaces, fetchNotifications]);

  useEffect(() => {
    const query = deferredSearchText.trim();
    if (!query) {
      clearSearch();
      return;
    }
    const timer = setTimeout(() => {
      searchWorkspace(query);
    }, 250);
    return () => clearTimeout(timer);
  }, [clearSearch, deferredSearchText, searchWorkspace]);

  const handleCreateWorkspace = async (e) => {
    e.preventDefault();
    const created = await createWorkspace(workspaceForm);
    if (created) {
      setWorkspaceForm({ name: '', description: '' });
    }
  };

  const handleCreateChannel = async () => {
    const name = window.prompt('Channel name');
    if (!name) return;
    await createChannel(name);
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    const created = await createTask({ title: taskTitle });
    if (created) {
      setTaskTitle('');
    }
  };

  const unreadNotifications = notifications.filter((note) => !note.read).length;
  const taskColumns = {
    todo: tasks.filter((task) => task.status === 'todo'),
    in_progress: tasks.filter((task) => task.status === 'in_progress'),
    done: tasks.filter((task) => task.status === 'done'),
  };

  if (loading && workspaces.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f4efe6]">
        <div className="rounded-full border-4 border-stone-300 border-t-amber-600 p-4 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4efe6] text-stone-900">
      <div className="mx-auto flex min-h-screen max-w-[1800px] gap-4 p-4">
        <aside className="flex w-24 flex-col rounded-[2rem] border border-stone-200 bg-[#fffaf2] p-4 shadow-[0_20px_60px_rgba(87,63,24,0.08)]">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-lg font-bold text-white shadow-lg">
            NX
          </div>
          <div className="flex flex-1 flex-col gap-3">
            {workspaces.map((workspace) => (
              <button
                key={workspace._id}
                onClick={() => setActiveWorkspace(workspace)}
                className={`h-14 w-14 rounded-2xl border text-sm font-semibold transition ${
                  activeWorkspace?._id === workspace._id
                    ? 'border-amber-500 bg-amber-500 text-white shadow-lg'
                    : 'border-stone-200 bg-white text-stone-700 hover:border-amber-300 hover:text-amber-700'
                }`}
                title={workspace.name}
              >
                {workspace.name.slice(0, 2).toUpperCase()}
              </button>
            ))}
          </div>
          <button
            onClick={logout}
            className="mt-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 transition hover:bg-rose-500 hover:text-white"
            title="Logout"
          >
            <PowerIcon className="h-5 w-5" />
          </button>
        </aside>

        <section className="flex w-80 flex-col rounded-[2rem] border border-stone-200 bg-[#fffdf8] shadow-[0_20px_60px_rgba(87,63,24,0.08)]">
          <div className="border-b border-stone-200 px-6 py-6">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-stone-500">Workspace Hub</p>
            <h1 className="mt-2 text-2xl font-semibold text-stone-900">
              {activeWorkspace?.name || 'Create your first workspace'}
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              {activeWorkspace?.description || 'Set up channels, tasks, chat history, and notifications.'}
            </p>
          </div>

          <div className="space-y-6 overflow-y-auto p-6">
            <form onSubmit={handleCreateWorkspace} className="rounded-3xl bg-[#f7f1e4] p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-stone-800">
                <Squares2X2Icon className="h-5 w-5 text-amber-700" />
                New workspace
              </div>
              <input
                value={workspaceForm.name}
                onChange={(e) => setWorkspaceForm((state) => ({ ...state, name: e.target.value }))}
                placeholder="Product squad"
                className="mt-4 w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none focus:border-amber-400"
              />
              <textarea
                value={workspaceForm.description}
                onChange={(e) => setWorkspaceForm((state) => ({ ...state, description: e.target.value }))}
                placeholder="What this workspace is for"
                rows="3"
                className="mt-3 w-full rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none focus:border-amber-400"
              />
              <button
                type="submit"
                disabled={saving}
                className="mt-3 w-full rounded-2xl bg-stone-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-stone-700 disabled:opacity-60"
              >
                Create workspace
              </button>
            </form>

            <div>
              <div className="mb-3 flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-stone-500">Channels</p>
                <button
                  onClick={handleCreateChannel}
                  className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 transition hover:bg-amber-200"
                >
                  <PlusIcon className="h-4 w-4" />
                  Add
                </button>
              </div>
              <div className="space-y-2">
                {channels.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-stone-300 bg-stone-50 p-4 text-sm text-stone-500">
                    No channels yet.
                  </div>
                ) : (
                  channels.map((channel) => (
                    <button
                      key={channel._id}
                      onClick={() => setActiveChannel(channel)}
                      className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition ${
                        activeChannel?._id === channel._id
                          ? 'bg-stone-900 text-white'
                          : 'bg-stone-50 text-stone-700 hover:bg-amber-50 hover:text-amber-900'
                      }`}
                    >
                      <HashtagIcon className="h-4 w-4" />
                      <span className="truncate text-sm font-medium">{channel.name}</span>
                    </button>
                  ))
                )}
              </div>
            </div>

            {error ? (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
                <div className="flex items-center justify-between gap-4">
                  <span>{error}</span>
                  <button onClick={clearError} className="text-xs font-semibold uppercase tracking-wide">
                    Clear
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </section>

        <main className="flex min-w-0 flex-1 flex-col rounded-[2rem] border border-stone-200 bg-[#fffdf8] shadow-[0_20px_60px_rgba(87,63,24,0.08)]">
          <div className="border-b border-stone-200 px-8 py-6">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-stone-500">Collaboration</p>
                <h2 className="mt-2 text-3xl font-semibold text-stone-900">
                  {activeChannel ? `# ${activeChannel.name}` : 'Select a channel'}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <MagnifyingGlassIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input
                    value={searchText}
                    onChange={(e) => startTransition(() => setSearchText(e.target.value))}
                    placeholder="Search messages, tasks, channels"
                    className="w-80 rounded-2xl border border-stone-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-amber-400"
                  />
                </div>
                <div className="flex items-center gap-3 rounded-2xl bg-[#f7f1e4] px-4 py-3 text-sm text-stone-700">
                  <UserGroupIcon className="h-4 w-4 text-amber-700" />
                  <span>{activeWorkspace?.members?.length || 1} members</span>
                </div>
                <div className="flex items-center gap-2 rounded-2xl bg-stone-900 px-4 py-3 text-sm text-white">
                  <BellIcon className="h-4 w-4" />
                  <span>{unreadNotifications} unread</span>
                </div>
              </div>
            </div>

            {searchResults ? (
              <div className="mt-4 grid gap-3 rounded-3xl border border-stone-200 bg-white p-4 md:grid-cols-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-stone-500">Channels</p>
                  <div className="mt-2 space-y-2 text-sm text-stone-700">
                    {(searchResults.channels || []).slice(0, 3).map((item) => (
                      <div key={item._id} className="rounded-xl bg-stone-50 px-3 py-2">{item.name}</div>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-stone-500">Messages</p>
                  <div className="mt-2 space-y-2 text-sm text-stone-700">
                    {(searchResults.messages || []).slice(0, 3).map((item) => (
                      <div key={item._id} className="rounded-xl bg-stone-50 px-3 py-2">{item.content}</div>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-stone-500">Tasks</p>
                  <div className="mt-2 space-y-2 text-sm text-stone-700">
                    {(searchResults.tasks || []).slice(0, 3).map((item) => (
                      <div key={item._id} className="rounded-xl bg-stone-50 px-3 py-2">{item.title}</div>
                    ))}
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          <div className="flex min-h-0 flex-1 flex-col xl:flex-row">
            <div className="min-w-0 flex-1">
              <ChatWindow />
            </div>

            <aside className="w-full border-t border-stone-200 bg-[#fff8ed] xl:w-[380px] xl:border-l xl:border-t-0">
              <div className="space-y-6 p-6">
                <section>
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-[0.3em] text-stone-500">Tasks</p>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-stone-700">
                      {tasks.length}
                    </span>
                  </div>
                  <form onSubmit={handleCreateTask} className="mt-3 flex gap-2">
                    <input
                      value={taskTitle}
                      onChange={(e) => setTaskTitle(e.target.value)}
                      placeholder="Add a task"
                      className="flex-1 rounded-2xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none focus:border-amber-400"
                    />
                    <button
                      type="submit"
                      className="rounded-2xl bg-amber-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-amber-600"
                    >
                      Add
                    </button>
                  </form>
                  <div className="mt-4 space-y-4">
                    <div>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-stone-500">Todo</p>
                      <div className="space-y-3">
                        {taskColumns.todo.map((task) => (
                          <TaskCard key={task._id} task={task} onMove={updateTaskStatus} />
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-stone-500">In progress</p>
                      <div className="space-y-3">
                        {taskColumns.in_progress.map((task) => (
                          <TaskCard key={task._id} task={task} onMove={updateTaskStatus} />
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-stone-500">Done</p>
                      <div className="space-y-3">
                        {taskColumns.done.map((task) => (
                          <TaskCard key={task._id} task={task} onMove={updateTaskStatus} />
                        ))}
                      </div>
                    </div>
                  </div>
                </section>

                <section>
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-[0.3em] text-stone-500">Notifications</p>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-stone-700">
                      {notifications.length}
                    </span>
                  </div>
                  <div className="mt-4 space-y-3">
                    {notifications.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-4 text-sm text-stone-500">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.slice(0, 6).map((note) => (
                        <div
                          key={note._id}
                          className={`rounded-2xl border p-4 text-sm ${
                            note.read ? 'border-stone-200 bg-white text-stone-600' : 'border-amber-200 bg-amber-50 text-stone-800'
                          }`}
                        >
                          <p>{note.content}</p>
                          <p className="mt-2 text-xs text-stone-500">
                            {new Date(note.createdAt).toLocaleString()}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </section>
              </div>
            </aside>
          </div>
        </main>
      </div>

      <div className="pointer-events-none fixed bottom-4 right-6 rounded-full bg-white/80 px-4 py-2 text-xs font-medium text-stone-600 shadow-sm">
        Signed in as {user?.name || 'User'}
      </div>
    </div>
  );
};

export default Workspace;
