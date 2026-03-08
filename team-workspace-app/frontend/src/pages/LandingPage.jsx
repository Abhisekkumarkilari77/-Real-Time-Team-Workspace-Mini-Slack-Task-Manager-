import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  BoltIcon,
  ChatBubbleLeftRightIcon,
  FolderArrowDownIcon,
  BellAlertIcon,
  CheckBadgeIcon,
} from '@heroicons/react/24/outline';

const featureCards = [
  {
    icon: ChatBubbleLeftRightIcon,
    title: 'Realtime chat history',
    text: 'Channels store messages in MongoDB and update live through WebSockets.',
  },
  {
    icon: FolderArrowDownIcon,
    title: 'Files in database',
    text: 'Documents and images are uploaded to MongoDB GridFS instead of a local folder.',
  },
  {
    icon: BellAlertIcon,
    title: 'Tasks and notifications',
    text: 'Track work status and keep a readable notification history inside the workspace.',
  },
];

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f7f1e4_0%,#efe2c8_100%)] text-stone-900">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="rounded-[2rem] border border-stone-200 bg-[#fffdf8]/90 px-6 py-5 shadow-[0_20px_60px_rgba(87,63,24,0.08)] backdrop-blur">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <Link to="/" className="inline-flex items-center gap-3 text-stone-900">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-lg">
                <BoltIcon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xl font-semibold tracking-tight">Nexus Workspace</p>
                <p className="text-xs uppercase tracking-[0.25em] text-stone-500">Lightweight team operations</p>
              </div>
            </Link>

            <nav className="flex flex-wrap items-center gap-3 text-sm">
              <a href="#features" className="rounded-full px-4 py-2 text-stone-600 transition hover:bg-stone-100 hover:text-stone-900">
                Features
              </a>
              <a href="#workflow" className="rounded-full px-4 py-2 text-stone-600 transition hover:bg-stone-100 hover:text-stone-900">
                Workflow
              </a>
              <Link to="/auth" className="rounded-full px-4 py-2 font-medium text-stone-700 transition hover:bg-stone-100">
                Sign in
              </Link>
              <Link
                to="/auth"
                className="rounded-full bg-stone-900 px-5 py-2.5 font-semibold text-white transition hover:bg-stone-700"
              >
                Open app
              </Link>
            </nav>
          </div>
        </header>

        <main className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="overflow-hidden rounded-[2rem] border border-stone-200 bg-[#fffdf8] shadow-[0_30px_80px_rgba(87,63,24,0.12)]">
            <div className="grid gap-8 p-8 lg:p-12">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-4 py-2 text-sm font-medium text-amber-900"
              >
                <CheckBadgeIcon className="h-5 w-5" />
                Chat, files, notifications, and tasks in one flow
              </motion.div>

              <div>
                <motion.h1
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.05 }}
                  className="max-w-3xl text-5xl font-semibold leading-tight text-stone-900 sm:text-6xl"
                >
                  A warmer, simpler workspace for teams that need the basics to actually work.
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.12 }}
                  className="mt-6 max-w-2xl text-lg leading-8 text-stone-600"
                >
                  Create a workspace, open channels, upload files into MongoDB, keep message history, manage tasks, and review notification history without leaving the app.
                </motion.p>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.18 }}
                className="flex flex-col gap-3 sm:flex-row"
              >
                <Link
                  to="/auth"
                  className="rounded-[1.4rem] bg-stone-900 px-6 py-4 text-center text-base font-semibold text-white transition hover:bg-stone-700"
                >
                  Start building
                </Link>
                <a
                  href="#features"
                  className="rounded-[1.4rem] border border-stone-200 bg-white px-6 py-4 text-center text-base font-semibold text-stone-700 transition hover:border-amber-300 hover:text-amber-900"
                >
                  See features
                </a>
              </motion.div>
            </div>
          </section>

          <section className="overflow-hidden rounded-[2rem] border border-stone-200 bg-[radial-gradient(circle_at_top_left,#fbbf24_0%,#fb923c_35%,#292524_100%)] text-white shadow-[0_30px_80px_rgba(87,63,24,0.18)]">
            <div className="p-8 lg:p-10">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-white/70">Inside the app</p>
              <h2 className="mt-3 text-3xl font-semibold leading-tight">One workspace surface for daily team work.</h2>
              <div className="mt-8 space-y-4">
                <div className="rounded-3xl bg-white/10 p-5 backdrop-blur">
                  <p className="text-sm font-semibold">Workspace creation</p>
                  <p className="mt-2 text-sm leading-6 text-white/80">Set up a workspace from the left panel and get a default `general` channel immediately.</p>
                </div>
                <div className="rounded-3xl bg-white/10 p-5 backdrop-blur">
                  <p className="text-sm font-semibold">Stored file uploads</p>
                  <p className="mt-2 text-sm leading-6 text-white/80">Images and documents are streamed into MongoDB GridFS and linked back to chat messages.</p>
                </div>
                <div className="rounded-3xl bg-white/10 p-5 backdrop-blur">
                  <p className="text-sm font-semibold">Task and notification side panel</p>
                  <p className="mt-2 text-sm leading-6 text-white/80">See task cards, update status, and keep recent notifications visible while chatting.</p>
                </div>
              </div>
            </div>
          </section>
        </main>

        <section id="features" className="mt-6 rounded-[2rem] border border-stone-200 bg-[#fffdf8] p-8 shadow-[0_20px_60px_rgba(87,63,24,0.08)] lg:p-10">
          <div className="flex flex-col gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-stone-500">Features</p>
            <h2 className="text-3xl font-semibold text-stone-900">Built around the features you asked to see working.</h2>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {featureCards.map((card, index) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.35, delay: index * 0.06 }}
                  className="rounded-[1.8rem] border border-stone-200 bg-stone-50 p-6"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 text-xl font-semibold text-stone-900">{card.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-stone-600">{card.text}</p>
                </motion.div>
              );
            })}
          </div>
        </section>

        <section id="workflow" className="mt-6 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-[2rem] border border-stone-200 bg-[#fffdf8] p-8 shadow-[0_20px_60px_rgba(87,63,24,0.08)]">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-stone-500">Workflow</p>
            <h3 className="mt-3 text-3xl font-semibold text-stone-900">Three simple steps.</h3>
            <div className="mt-8 space-y-5">
              <div>
                <p className="text-sm font-semibold text-stone-900">1. Create a workspace</p>
                <p className="mt-1 text-sm leading-6 text-stone-600">The app creates the workspace and seeds a `general` channel.</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-stone-900">2. Chat and upload files</p>
                <p className="mt-1 text-sm leading-6 text-stone-600">Messages, attachments, and history are persisted through the backend.</p>
              </div>
              <div>
                <p className="text-sm font-semibold text-stone-900">3. Manage tasks and watch notifications</p>
                <p className="mt-1 text-sm leading-6 text-stone-600">Keep work visible without opening a second tool.</p>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-stone-200 bg-[#fff8ed] p-8 shadow-[0_20px_60px_rgba(87,63,24,0.08)]">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-stone-500">Ready</p>
            <h3 className="mt-3 text-3xl font-semibold text-stone-900">Use the same warm theme from the login page across the whole product.</h3>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-stone-600">
              The landing page now shares the login page palette: cream background, amber-orange highlights, white cards, dark text, and softer shadows instead of the older navy gradient.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/auth"
                className="rounded-[1.4rem] bg-amber-500 px-6 py-4 text-center text-base font-semibold text-white transition hover:bg-amber-600"
              >
                Go to login
              </Link>
              <Link
                to="/app"
                className="rounded-[1.4rem] border border-stone-200 bg-white px-6 py-4 text-center text-base font-semibold text-stone-700 transition hover:border-amber-300 hover:text-amber-900"
              >
                Open workspace
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default LandingPage;
