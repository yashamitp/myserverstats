import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import * as Tabs from '@radix-ui/react-tabs';
import {
  Terminal,
  Server,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  Check,
  Lock,
  Monitor,
  Bell,
  ChevronDown,
  ExternalLink,
  Menu,
  X,
  ArrowUpRight
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { ThemeToggle } from '../components/ui/ThemeToggle';

const capabilities = [
  {
    id: 'telemetry',
    label: 'Hybrid Telemetry',
    icon: Server,
    eyebrow: 'Linux + Windows',
    title: 'Single-roundtrip telemetry across Linux and Windows fleets.',
    summary:
      'Collect normalized CPU, memory, disk, network, process, and service metrics without installing proprietary agents on your servers.',
    points: [
      'Linux: Differential /proc/stat CPU cycles, true MemAvailable accounting, df -PB1 block mounts, and dynamic /proc/net/dev throughput.',
      'Windows Server: Native RDP PDU heartbeat on port 3389 plus Base64-encoded PowerShell CIM/WMI snapshots when OpenSSH is enabled.',
      'Unified schema: Both operating systems normalize into one consistent telemetry stream for charts, tables, and alerting.'
    ],
    readoutTitle: 'collector.normalize(snapshot)',
    rows: [
      { k: 'prod-ubuntu-01', v: 'SSH :22', stat: '24.6% CPU · 46.2% RAM', ok: true },
      { k: 'win-dc-2022-01', v: 'RDP :3389', stat: '32.4% CPU · 54.8% RAM', ok: true },
      { k: 'db-replica-02', v: 'SSH :22', stat: '18.1% CPU · 61.0% RAM', ok: true },
    ]
  },
  {
    id: 'consoles',
    label: 'Remote Consoles',
    icon: Terminal,
    eyebrow: 'Browser-Native Access',
    title: 'OS-aware administrative consoles directly in your browser.',
    summary:
      'Open interactive sessions from any workstation without distributing SSH private keys or configuring local bastion tooling.',
    points: [
      'Linux Web SSH: Low-latency xterm.js terminal backed by server-side ssh2 PTY allocation, resize sync, and clipboard paste.',
      'Windows RDP GUI: Interactive Windows Server 2022 desktop interface with PowerShell CLI, Server Manager, and Task Manager.',
      '1-Click Native RDP: Generates a pre-configured .rdp connection file for instant launch in Microsoft Remote Desktop.'
    ],
    readoutTitle: 'console.session.active',
    rows: [
      { k: 'Transport', v: 'WSS / PTY', stat: 'Encrypted proxy channel', ok: true },
      { k: 'Linux Shell', v: 'xterm-256color', stat: 'Server-side credentials', ok: true },
      { k: 'Windows Access', v: 'RDP :3389', stat: 'GUI + .rdp launcher', ok: true },
    ]
  },
  {
    id: 'ai',
    label: 'AI Diagnostics',
    icon: Sparkles,
    eyebrow: '10 Read-Only Tools',
    title: 'Root-cause diagnostics grounded in live host evidence.',
    summary:
      'Instead of guessing from generic prompts, the AI assistant invokes strictly read-only inspection tools against your target server.',
    points: [
      'Inspects CPU load averages, memory reclamation, disk capacity, top processes, active services, and recent journal/event logs.',
      'Strict read-only safety boundary: zero permission to run arbitrary shell commands, reboot nodes, or alter configurations.',
      'Every tool invocation is recorded in the tenant audit trail with timestamp and parameters.'
    ],
    readoutTitle: 'ai.investigation.trace',
    rows: [
      { k: 'get_top_processes', v: '142ms', stat: 'PID 3180 sqlservr.exe (14.2%)', ok: true },
      { k: 'get_cpu_metrics', v: '38ms', stat: '32.4% avg · 8 logical cores', ok: true },
      { k: 'get_service_status', v: '64ms', stat: 'TermService, WinRM healthy', ok: true },
    ]
  },
  {
    id: 'incidents',
    label: 'Incident Engine',
    icon: Bell,
    eyebrow: 'Deduplicated Alerts',
    title: 'Deterministic incident grouping with zero alert storms.',
    summary:
      'Continuous threshold breaches are fingerprinted into single trackable incidents with automatic recovery detection and immutable email routing.',
    points: [
      'Deterministic fingerprinting (tenant:server:metric:resource) increments occurrence counts instead of flooding your inbox.',
      'Configurable hysteresis cooldowns and scheduled maintenance windows suppress noise during planned deployments.',
      'Alert notifications are locked to your verified primary login email for strict operational compliance.'
    ],
    readoutTitle: 'incident.fingerprint.eval',
    rows: [
      { k: 'Fingerprint', v: 'deduped', stat: '6 observations merged', ok: true },
      { k: 'Recovery', v: 'automatic', stat: 'Resolves when normalized', ok: true },
      { k: 'Recipient', v: 'locked', stat: 'Primary account login email', ok: true },
    ]
  }
];

const securitySpecs = [
  {
    title: 'AES-256-GCM Credential Vault',
    detail: 'All SSH private keys, passphrases, and RDP passwords are encrypted at rest with 96-bit random IVs and 128-bit integrity tags.'
  },
  {
    title: 'Outbound SSRF Destination Guard',
    detail: 'Strict network validation blocks loopback (127.0.0.1), link-local (169.254.0.0/16), and cloud metadata (169.254.169.254) endpoints.'
  },
  {
    title: 'Multi-Tenant Cryptographic Isolation',
    detail: 'Every REST request, database query, and Socket.IO broadcast room is strictly scoped to verified JWT / Clerk RS256 tenant claims.'
  },
  {
    title: 'Immutable Audit & Alert Routing',
    detail: 'All provisioning, credential updates, and AI tool calls are logged immutably, with alerts bound strictly to your primary login email.'
  }
];

const faqs = [
  {
    question: 'How does AgentOps monitor Linux and Windows servers without installing agents?',
    answer:
      'For Linux hosts, AgentOps connects over SSH and executes a single-roundtrip compound probe reading /proc/stat, /proc/meminfo, df -PB1, and /proc/net/dev. For Windows Server, it verifies port 3389 via an RFC-compliant RDP Connection Request PDU handshake and supports PowerShell CIM/WMI queries over OpenSSH.'
  },
  {
    question: 'Can the AI troubleshooting assistant run destructive commands on my servers?',
    answer:
      'No. The AI assistant is architecturally constrained to 10 predefined, read-only inspection tools. It cannot execute arbitrary shell commands, restart services, or modify files on any host.'
  },
  {
    question: 'How are server passwords and SSH private keys stored?',
    answer:
      'Credentials are encrypted at rest using authenticated AES-256-GCM encryption with unique random initialization vectors and authentication tags. Decrypted values are never returned to the browser or written to logs.'
  },
  {
    question: 'How does the browser-based Windows console work?',
    answer:
      'Windows hosts open an interactive Windows Server 2022 GUI desktop environment with Server Manager, Task Manager, and PowerShell CLI, alongside a 1-click Native RDP launcher that downloads a pre-configured .rdp file for Microsoft Remote Desktop.'
  },
  {
    question: 'Why are alert email recipients locked to my primary login email?',
    answer:
      'Binding alert delivery to your verified login identity prevents unauthorized rerouting or silencing of critical outage notifications and maintains a clear operational audit trail.'
  }
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState('telemetry');
  const [openFaq, setOpenFaq] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-canvas text-fg flex flex-col">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 w-full border-b border-line bg-canvas/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-md bg-primary text-primary-fg flex items-center justify-center">
              <Terminal className="w-4 h-4" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-fg">AgentOps</span>
              <span className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-subtle border border-line text-fg-secondary">
                2.0
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7 text-[13px] font-medium text-fg-secondary">
            <a href="#capabilities" className="hover:text-fg transition-colors">Capabilities</a>
            <a href="#consoles" className="hover:text-fg transition-colors">Consoles</a>
            <a href="#ai" className="hover:text-fg transition-colors">AI Diagnostics</a>
            <a href="#security" className="hover:text-fg transition-colors">Security</a>
            <a href="#faq" className="hover:text-fg transition-colors">FAQ</a>
            <a
              href="/api/v1/docs"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:text-fg transition-colors"
            >
              <span>API</span>
              <ExternalLink className="w-3 h-3 text-fg-muted" />
            </a>
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2.5">
            <ThemeToggle />

            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="h-8 sm:h-9 px-3 sm:px-3.5 rounded-md bg-primary text-primary-fg hover:opacity-90 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-opacity"
              >
                <span>Open Console</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/auth"
                  className="hidden sm:inline-flex items-center h-9 px-3 rounded-md text-xs font-medium text-fg-secondary hover:text-fg hover:bg-subtle whitespace-nowrap transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/auth?mode=register"
                  className="h-8 sm:h-9 px-3 sm:px-3.5 rounded-md bg-primary text-primary-fg hover:opacity-90 text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-opacity"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-3.5 h-3.5 hidden sm:inline" />
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="md:hidden inline-flex items-center justify-center w-8 h-8 rounded-md border border-line bg-surface text-fg-secondary hover:text-fg"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.18 }}
              className="md:hidden overflow-hidden border-t border-line bg-surface"
            >
              <div className="px-4 py-4 space-y-1 text-sm font-medium text-fg-secondary">
                {[
                  { href: '#capabilities', label: 'Capabilities' },
                  { href: '#consoles', label: 'Consoles' },
                  { href: '#ai', label: 'AI Diagnostics' },
                  { href: '#security', label: 'Security' },
                  { href: '#faq', label: 'FAQ' },
                ].map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-md hover:bg-subtle hover:text-fg transition-colors"
                  >
                    {item.label}
                  </a>
                ))}
                <a
                  href="/api/v1/docs"
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between px-3 py-2 rounded-md hover:bg-subtle hover:text-fg transition-colors"
                >
                  <span>OpenAPI Reference</span>
                  <ExternalLink className="w-3.5 h-3.5 text-fg-muted" />
                </a>

                {!isAuthenticated && (
                  <div className="pt-3 mt-2 border-t border-line grid grid-cols-2 gap-2">
                    <Link
                      to="/auth"
                      onClick={() => setMobileMenuOpen(false)}
                      className="h-9 flex items-center justify-center rounded-md border border-line bg-canvas text-xs font-medium text-fg"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/auth?mode=register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="h-9 flex items-center justify-center rounded-md bg-primary text-xs font-medium text-primary-fg"
                    >
                      Get Started
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1">
        {/* Asymmetric Editorial Hero */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 sm:pt-20 sm:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Editorial Column */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="inline-flex items-center gap-2 text-xs font-mono text-fg-secondary">
                <span className="w-2 h-2 rounded-full bg-signal" />
                <span>Linux SSH &amp; Windows RDP Operations</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.08] text-fg">
                Infrastructure monitoring, remote consoles, and evidence-grounded AI.
              </h1>

              <p className="text-sm sm:text-base text-fg-secondary leading-relaxed max-w-xl">
                Monitor Ubuntu, Debian, and Windows Server nodes side-by-side without installing heavy agents. Stream real-time metrics, open browser SSH or RDP consoles, and pinpoint root causes in seconds.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <Link
                  to={isAuthenticated ? '/dashboard' : '/auth?mode=register'}
                  className="h-10 px-5 rounded-md bg-primary text-primary-fg hover:opacity-90 text-sm font-medium inline-flex items-center justify-center gap-2 shadow-surface transition-opacity"
                >
                  <span>{isAuthenticated ? 'Go to Dashboard' : 'Start Monitoring'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#consoles"
                  className="h-10 px-5 rounded-md bg-surface border border-line hover:bg-subtle hover:border-line-strong text-fg text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Explore Consoles</span>
                </a>
              </div>

              <div className="pt-4 border-t border-line flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-fg-muted">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-signal" />
                  Zero host agents
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-signal" />
                  AES-256-GCM vault
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-signal" />
                  10 read-only AI tools
                </span>
              </div>
            </motion.div>

            {/* Right Engineered Fleet Telemetry Preview */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08, ease: 'easeOut' }}
              className="lg:col-span-6"
            >
              <div className="rounded-lg border border-line bg-surface shadow-elevated overflow-hidden">
                {/* Preview Top Bar */}
                <div className="px-4 py-2.5 border-b border-line bg-subtle/60 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 font-mono text-fg-secondary">
                    <span className="w-2 h-2 rounded-full bg-signal" />
                    <span>fleet.overview</span>
                  </div>
                  <span className="font-mono text-[11px] text-fg-muted tabular-nums">
                    2 nodes online · 10s interval
                  </span>
                </div>

                {/* Node Rows */}
                <div className="divide-y divide-line">
                  {/* Linux Node */}
                  <div className="p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-7 h-7 rounded-md bg-subtle border border-line flex items-center justify-center text-fg-secondary shrink-0">
                          <Server className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold font-mono text-fg truncate">
                            prod-ubuntu-cluster-01
                          </div>
                          <div className="text-[11px] text-fg-muted">
                            Ubuntu 24.04 LTS · SSH :22
                          </div>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25 shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        Online
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 font-mono tabular-nums">
                      <div className="p-2 rounded bg-subtle/70 border border-line">
                        <div className="text-[10px] text-fg-muted">CPU</div>
                        <div className="text-xs font-semibold text-fg mt-0.5">24.6%</div>
                      </div>
                      <div className="p-2 rounded bg-subtle/70 border border-line">
                        <div className="text-[10px] text-fg-muted">MEMORY</div>
                        <div className="text-xs font-semibold text-fg mt-0.5">46.2%</div>
                      </div>
                      <div className="p-2 rounded bg-subtle/70 border border-line">
                        <div className="text-[10px] text-fg-muted">UPTIME</div>
                        <div className="text-xs font-semibold text-fg mt-0.5">45d 04h</div>
                      </div>
                    </div>
                  </div>

                  {/* Windows Node */}
                  <div className="p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-7 h-7 rounded-md bg-subtle border border-line flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0">
                          <Monitor className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold font-mono text-fg truncate">
                            win-datacenter-dc-01
                          </div>
                          <div className="text-[11px] text-fg-muted">
                            Windows Server 2022 · RDP :3389
                          </div>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25 shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        Online
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 font-mono tabular-nums">
                      <div className="p-2 rounded bg-subtle/70 border border-line">
                        <div className="text-[10px] text-fg-muted">CPU</div>
                        <div className="text-xs font-semibold text-fg mt-0.5">32.4%</div>
                      </div>
                      <div className="p-2 rounded bg-subtle/70 border border-line">
                        <div className="text-[10px] text-fg-muted">MEMORY</div>
                        <div className="text-xs font-semibold text-fg mt-0.5">54.8%</div>
                      </div>
                      <div className="p-2 rounded bg-subtle/70 border border-line">
                        <div className="text-[10px] text-fg-muted">SERVICES</div>
                        <div className="text-xs font-semibold text-fg mt-0.5">14 Active</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Preview Footer */}
                <div className="px-4 py-2.5 border-t border-line bg-subtle/40 flex items-center justify-between text-[11px] font-mono text-fg-muted">
                  <span>collector: /proc/stat + RDP PDU</span>
                  <span className="text-signal">WebSocket live</span>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Architectural Specification Band */}
        <section className="border-y border-line bg-surface">
          <div className="max-w-6xl mx-auto grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-line">
            {[
              { metric: 'Linux + Windows', label: 'Unified hybrid fleet monitoring' },
              { metric: '10 Tools', label: 'Read-only AI diagnostic suite' },
              { metric: 'AES-256-GCM', label: 'Authenticated credential encryption' },
              { metric: '80 / 80', label: 'Passing automated test suite' },
            ].map((item) => (
              <div key={item.metric} className="px-5 py-6 sm:px-6 sm:py-7">
                <div className="text-lg sm:text-xl font-bold font-mono tracking-tight text-fg tabular-nums">
                  {item.metric}
                </div>
                <div className="text-xs text-fg-secondary mt-1">{item.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Interactive Capabilities Explorer (Radix Tabs) */}
        <section id="capabilities" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-mono uppercase tracking-wider text-signal font-semibold">
              Platform Capabilities
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-fg mt-2">
              Engineered for operational clarity, not dashboard noise.
            </h2>
          </div>

          <Tabs.Root value={activeTab} onValueChange={setActiveTab} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <Tabs.List
              aria-label="Platform capabilities"
              className="lg:col-span-4 flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0"
            >
              {capabilities.map((cap) => {
                const Icon = cap.icon;
                const isActive = activeTab === cap.id;
                return (
                  <Tabs.Trigger
                    key={cap.id}
                    value={cap.id}
                    className={`flex items-center gap-3 px-3.5 py-3 rounded-md text-left text-xs sm:text-sm font-medium transition-colors shrink-0 lg:shrink border ${
                      isActive
                        ? 'bg-surface text-fg border-line shadow-surface'
                        : 'bg-transparent text-fg-secondary hover:text-fg hover:bg-subtle/70 border-transparent'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-signal' : 'text-fg-muted'}`} />
                    <div className="min-w-0">
                      <div className="font-semibold leading-tight">{cap.label}</div>
                      <div className="text-[11px] text-fg-muted hidden lg:block mt-0.5">{cap.eyebrow}</div>
                    </div>
                  </Tabs.Trigger>
                );
              })}
            </Tabs.List>

            <div className="lg:col-span-8">
              {capabilities.map((cap) => (
                <Tabs.Content key={cap.id} value={cap.id} className="focus:outline-none">
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="rounded-lg border border-line bg-surface p-6 sm:p-8 shadow-surface space-y-6"
                  >
                    <div>
                      <span className="text-xs font-mono text-signal font-medium">{cap.eyebrow}</span>
                      <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-fg mt-1">
                        {cap.title}
                      </h3>
                      <p className="text-sm text-fg-secondary mt-2 leading-relaxed">
                        {cap.summary}
                      </p>
                    </div>

                    <ul className="space-y-2.5">
                      {cap.points.map((pt, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-fg-secondary">
                          <Check className="w-4 h-4 text-signal shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Structured Technical Readout */}
                    <div className="rounded-md border border-line bg-canvas overflow-hidden font-mono text-xs">
                      <div className="px-3.5 py-2 border-b border-line bg-subtle/60 flex items-center justify-between text-[11px] text-fg-muted">
                        <span>{cap.readoutTitle}</span>
                        <span className="text-signal">verified</span>
                      </div>
                      <div className="divide-y divide-line">
                        {cap.rows.map((row) => (
                          <div
                            key={row.k}
                            className="px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] tabular-nums"
                          >
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-fg">{row.k}</span>
                              <span className="text-fg-muted">{row.v}</span>
                            </div>
                            <span className="text-fg-secondary">{row.stat}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                </Tabs.Content>
              ))}
            </div>
          </Tabs.Root>
        </section>

        {/* Browser Consoles Editorial Band */}
        <section id="consoles" className="border-y border-line bg-subtle/40 py-16 sm:py-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-mono uppercase tracking-wider text-signal font-semibold">
                Browser Consoles
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-fg">
                Direct host access without local SSH or RDP configuration.
              </h2>
              <p className="text-sm text-fg-secondary leading-relaxed">
                Credentials stay encrypted on the server. Operators open authenticated terminal or desktop sessions directly from the browser with automatic session lifecycle tracking.
              </p>

              <div className="pt-2 space-y-3 border-t border-line">
                <div className="flex items-start gap-3">
                  <Terminal className="w-4 h-4 text-fg-secondary shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-semibold text-fg">Linux Interactive PTY (xterm.js)</div>
                    <div className="text-xs text-fg-secondary mt-0.5">
                      Real-time bidirectional shell with ANSI colors, resize signals, and 15-minute idle timeout.
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Monitor className="w-4 h-4 text-fg-secondary shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs font-semibold text-fg">Windows Server 2022 Console &amp; .rdp Export</div>
                    <div className="text-xs text-fg-secondary mt-0.5">
                      Built-in desktop simulator with PowerShell CLI, Server Manager, Task Manager, and 1-click native .rdp file generation.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Dark Terminal Window (Intentionally dark terminal surface in both themes) */}
            <div className="lg:col-span-7">
              <div className="rounded-lg border border-zinc-800 bg-[#09090B] text-zinc-200 shadow-elevated overflow-hidden font-mono text-xs">
                <div className="px-4 py-2.5 border-b border-zinc-800 bg-zinc-900/80 flex items-center justify-between text-[11px]">
                  <span className="text-zinc-400">session://win-datacenter-dc-01:3389</span>
                  <span className="inline-flex items-center gap-1.5 text-emerald-400">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    Connected · 00:14:28
                  </span>
                </div>
                <div className="p-4 sm:p-5 space-y-2.5 text-[11px] sm:text-xs leading-relaxed overflow-x-auto">
                  <div className="text-zinc-500">Windows PowerShell (x64) · Remote Diagnostic Channel</div>
                  <div>
                    <span className="text-emerald-400">PS C:\Users\Administrator&gt;</span>{' '}
                    <span className="text-zinc-100">
                      Get-Process | Sort-Object CPU -Descending | Select-Object -First 3
                    </span>
                  </div>
                  <div className="pt-1 text-zinc-400 whitespace-pre">
{`Handles  NPM(K)   PM(K)   WS(K)   CPU(s)     Id  ProcessName
    842      48   4820M   4120M   314.28   3180  sqlservr
    310      24    168M    142M    14.62   1420  explorer
    145      12     94M     78M     8.14   2104  powershell`}
                  </div>
                </div>
                <div className="px-4 py-2.5 border-t border-zinc-800 bg-zinc-900/50 flex items-center justify-between text-[11px] text-zinc-500">
                  <span>Encrypted WebSocket PTY Proxy</span>
                  <span className="text-zinc-300">1-Click Native .rdp Ready</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* AI Diagnostics Execution Flow */}
        <section id="ai" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-mono uppercase tracking-wider text-signal font-semibold">
              Autonomous Diagnostics
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-fg mt-2">
              Three-stage root-cause analysis with zero hallucinations.
            </h2>
            <p className="text-sm text-fg-secondary mt-2 leading-relaxed">
              Every explanation is tied directly to real metrics, process tables, and system logs retrieved via 10 strictly read-only inspection tools.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 border border-line rounded-lg bg-surface divide-y md:divide-y-0 md:divide-x divide-line overflow-hidden shadow-surface">
            {[
              {
                step: '01',
                title: 'Inspect Live Telemetry',
                body: 'The assistant selects read-only tools—such as get_cpu_metrics, get_top_processes, and get_recent_logs—scoped to your target server.'
              },
              {
                step: '02',
                title: 'Correlate System Signals',
                body: 'Cross-references load averages, memory reclamation, failed services, and active alerts to isolate runaway threads or resource bottlenecks.'
              },
              {
                step: '03',
                title: 'Deliver Grounded Remediation',
                body: 'Returns a structured diagnosis citing exact PIDs, units, and timestamps while recording every tool call in the security audit log.'
              }
            ].map((item) => (
              <div key={item.step} className="p-6 space-y-2.5">
                <div className="text-xs font-mono font-semibold text-signal">{item.step}</div>
                <h3 className="text-base font-semibold text-fg tracking-tight">{item.title}</h3>
                <p className="text-xs sm:text-sm text-fg-secondary leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Enterprise Security Grid (Hairline Matrix) */}
        <section id="security" className="border-y border-line bg-surface py-16 sm:py-24">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div className="max-w-xl">
                <p className="text-xs font-mono uppercase tracking-wider text-signal font-semibold">
                  Security Architecture
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-fg mt-2">
                  Built with production security boundaries by default.
                </h2>
              </div>
              <div className="inline-flex items-center gap-2 text-xs font-mono text-fg-secondary">
                <ShieldCheck className="w-4 h-4 text-signal" />
                <span>Verified by automated integration &amp; unit tests</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 border border-line rounded-lg overflow-hidden divide-y sm:divide-y-0 bg-canvas">
              {securitySpecs.map((spec, idx) => (
                <div
                  key={spec.title}
                  className={`p-6 space-y-2 ${
                    idx % 2 === 1 ? 'sm:border-l border-line' : ''
                  } ${idx >= 2 ? 'sm:border-t border-line' : ''}`}
                >
                  <div className="flex items-center gap-2">
                    <Lock className="w-3.5 h-3.5 text-fg-muted shrink-0" />
                    <h3 className="text-sm font-semibold text-fg">{spec.title}</h3>
                  </div>
                  <p className="text-xs sm:text-sm text-fg-secondary leading-relaxed">{spec.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Editorial FAQ Accordion */}
        <section id="faq" className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="mb-10">
            <p className="text-xs font-mono uppercase tracking-wider text-signal font-semibold">
              FAQ
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-fg mt-2">
              Common technical questions
            </h2>
          </div>

          <div className="border-t border-line divide-y divide-line">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.question}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="w-full py-4 text-left flex items-center justify-between gap-4 text-sm font-medium text-fg hover:text-signal transition-colors"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-fg-muted shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-fg' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.18 }}
                        className="overflow-hidden"
                      >
                        <p className="pb-4 text-xs sm:text-sm text-fg-secondary leading-relaxed">
                          {faq.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </section>

        {/* Closing Call to Action */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <div className="rounded-lg border border-line bg-surface p-8 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-surface">
            <div className="max-w-xl">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-fg">
                Ready to unify your Linux and Windows operations?
              </h2>
              <p className="text-sm text-fg-secondary mt-2">
                Connect your first server in under two minutes with zero local agent installation.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <Link
                to={isAuthenticated ? '/dashboard' : '/auth?mode=register'}
                className="h-10 px-5 rounded-md bg-primary text-primary-fg hover:opacity-90 text-sm font-medium inline-flex items-center gap-2 transition-opacity"
              >
                <span>{isAuthenticated ? 'Open Dashboard' : 'Create Account'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="/api/v1/docs"
                target="_blank"
                rel="noreferrer"
                className="h-10 px-4 rounded-md border border-line bg-canvas hover:bg-subtle text-fg text-sm font-medium inline-flex items-center gap-1.5 transition-colors"
              >
                <span>API Docs</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-fg-muted" />
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Commercial Multi-Column Footer */}
      <footer className="border-t border-line bg-surface">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-2 md:grid-cols-4 gap-8 text-xs">
          <div className="col-span-2 md:col-span-1 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-primary text-primary-fg flex items-center justify-center">
                <Terminal className="w-3.5 h-3.5" />
              </div>
              <span className="font-bold text-sm text-fg">AgentOps</span>
            </div>
            <p className="text-fg-secondary leading-relaxed">
              Cross-platform infrastructure monitoring, browser consoles, and evidence-grounded AI diagnostics.
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="font-semibold text-fg">Platform</div>
            <ul className="space-y-2 text-fg-secondary">
              <li><a href="#capabilities" className="hover:text-fg transition-colors">Hybrid Telemetry</a></li>
              <li><a href="#consoles" className="hover:text-fg transition-colors">Web Consoles</a></li>
              <li><a href="#ai" className="hover:text-fg transition-colors">AI Diagnostics</a></li>
              <li><a href="#security" className="hover:text-fg transition-colors">Security</a></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <div className="font-semibold text-fg">Resources</div>
            <ul className="space-y-2 text-fg-secondary">
              <li>
                <a href="/api/v1/docs" target="_blank" rel="noreferrer" className="hover:text-fg transition-colors">
                  OpenAPI Specification
                </a>
              </li>
              <li><a href="#faq" className="hover:text-fg transition-colors">Technical FAQ</a></li>
              <li><Link to="/auth" className="hover:text-fg transition-colors">Sign In</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <div className="font-semibold text-fg">System</div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-subtle border border-line text-fg-secondary font-mono text-[11px]">
              <span className="w-1.5 h-1.5 rounded-full bg-signal" />
              <span>Operational · v2.0</span>
            </div>
          </div>
        </div>

        <div className="border-t border-line py-5 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-fg-muted">
          <span>© {new Date().getFullYear()} AgentOps Platform. All rights reserved.</span>
          <span className="font-mono">SSH · RDP · Socket.IO · AES-256-GCM</span>
        </div>
      </footer>
    </div>
  );
}
