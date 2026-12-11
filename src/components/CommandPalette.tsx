import { useEffect, useState, useMemo, useRef } from 'react';
import {
  Search,
  Download,
  Github,
  Linkedin,
  Mail,
  ArrowRight,
  Command,
  X,
  CornerDownLeft,
} from 'lucide-react';
import { navItems, personalInfo } from '../data/portfolio';

interface PaletteAction {
  id: string;
  label: string;
  category: 'Navigation' | 'Quick Actions';
  hint?: string;
  run: () => void;
  icon: 'nav' | 'download' | 'github' | 'linkedin' | 'mail';
}

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const actions = useMemo<PaletteAction[]>(() => {
    const navActions: PaletteAction[] = navItems.map((item) => ({
      id: `nav-${item.id}`,
      label: `Go to ${item.label}`,
      category: 'Navigation',
      hint: `#${item.id}`,
      icon: 'nav',
      run: () => {
        const el = document.getElementById(item.id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      },
    }));

    const quickActions: PaletteAction[] = [
      {
        id: 'resume',
        label: 'Download Resume (PDF)',
        category: 'Quick Actions',
        hint: 'ATS PDF',
        icon: 'download',
        run: () => {
          const a = document.createElement('a');
          a.href = personalInfo.resumeUrl;
          a.download = 'Namitha_Singu_Resume.pdf';
          a.click();
        },
      },
      {
        id: 'github',
        label: 'Open GitHub Profile',
        category: 'Quick Actions',
        hint: 'External',
        icon: 'github',
        run: () => window.open(personalInfo.githubUrl, '_blank', 'noreferrer'),
      },
      {
        id: 'linkedin',
        label: 'Open LinkedIn Profile',
        category: 'Quick Actions',
        hint: 'External',
        icon: 'linkedin',
        run: () => window.open(personalInfo.linkedinUrl, '_blank', 'noreferrer'),
      },
      {
        id: 'email',
        label: `Email ${personalInfo.email}`,
        category: 'Quick Actions',
        hint: 'mailto',
        icon: 'mail',
        run: () => {
          window.location.href = `mailto:${personalInfo.email}`;
        },
      },
    ];

    return [...quickActions, ...navActions];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.label.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        (a.hint && a.hint.toLowerCase().includes(q))
    );
  }, [actions, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape' && open) {
        setOpen(false);
      } else if (open) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setSelectedIndex((prev) => (prev + 1) % Math.max(1, filtered.length));
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setSelectedIndex((prev) =>
            prev <= 0 ? Math.max(0, filtered.length - 1) : prev - 1
          );
        } else if (e.key === 'Enter' && filtered[selectedIndex]) {
          e.preventDefault();
          filtered[selectedIndex].run();
          setOpen(false);
          setQuery('');
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, filtered, selectedIndex]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  const renderIcon = (icon: PaletteAction['icon']) => {
    switch (icon) {
      case 'download':
        return <Download className="size-4 text-primary" />;
      case 'github':
        return <Github className="size-4 text-primary" />;
      case 'linkedin':
        return <Linkedin className="size-4 text-primary" />;
      case 'mail':
        return <Mail className="size-4 text-primary" />;
      default:
        return <ArrowRight className="size-4 text-muted-foreground" />;
    }
  };

  return (
    <>
      {/* Subtle floating Ctrl+K trigger pill (desktop) */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open command palette"
        className="glass fixed bottom-5 right-5 z-40 hidden md:inline-flex items-center gap-2 rounded-full border border-border/80 px-3.5 py-2 text-xs font-medium text-muted-foreground shadow-lg transition-all hover:border-primary/60 hover:text-foreground hover:scale-105 cursor-pointer"
      >
        <Command className="size-3.5 text-primary" />
        <span>Quick Jump</span>
        <kbd className="rounded bg-secondary/80 px-1.5 py-0.5 font-mono text-[10px] text-foreground">
          Ctrl K
        </kbd>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Command Palette"
          className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[12vh]"
        >
          {/* Backdrop */}
          <div
            onClick={() => setOpen(false)}
            className="fixed inset-0 bg-background/75 backdrop-blur-sm"
          />

          {/* Palette Panel */}
          <div className="glass relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-primary/40 bg-background/95 shadow-2xl">
            <div className="flex items-center gap-3 border-b border-border/70 px-4 py-3">
              <Search className="size-4 text-primary shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to section, download resume, or open links..."
                className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close command palette"
                className="rounded-full p-1 text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <p className="py-8 text-center text-xs text-muted-foreground">
                  No matching commands for &ldquo;{query}&rdquo;
                </p>
              ) : (
                filtered.map((action, idx) => {
                  const isActive = idx === selectedIndex;
                  return (
                    <button
                      key={action.id}
                      type="button"
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => {
                        action.run();
                        setOpen(false);
                        setQuery('');
                      }}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-primary/15 text-foreground'
                          : 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        {renderIcon(action.icon)}
                        <span className="truncate font-medium">{action.label}</span>
                      </span>
                      <span className="flex items-center gap-1.5 shrink-0 font-mono text-[10px] text-muted-foreground">
                        {action.hint && <span>{action.hint}</span>}
                        {isActive && <CornerDownLeft className="size-3 text-primary" />}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t border-border/60 px-4 py-2 text-[10px] text-muted-foreground">
              <span>Use ↑ ↓ to navigate · Enter to run</span>
              <span>Esc to close</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
