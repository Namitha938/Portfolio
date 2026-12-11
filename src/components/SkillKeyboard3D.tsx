import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Keyboard, RotateCcw, Eye, Sparkles, Palette, Volume2, VolumeX } from 'lucide-react';

export interface SkillKey {
  id: string;
  label: string;       // Short cap legend (<= 5 chars)
  fullName: string;    // Full verified skill name
  category: string;    // Matches skillsCategories name
  color: string;       // Hex accent color for RGB keycap glow
  description: string; // Concise, verified usage context
  width?: number;      // Key width unit (default 1)
  hotkey?: string;     // Physical keyboard character trigger
}

interface KeyboardTheme {
  id: string;
  name: string;
  overrideColor: string | null; // null = per-category RGB
  swatch: string;
}

const KEYBOARD_THEMES: KeyboardTheme[] = [
  { id: 'rgb', name: 'Category RGB', overrideColor: null, swatch: 'linear-gradient(135deg,#38bdf8,#c084fc,#f472b6)' },
  { id: 'ocean', name: 'Neon Ocean', overrideColor: '#22d3ee', swatch: '#22d3ee' },
  { id: 'sunset', name: 'Sunset Synth', overrideColor: '#fb7185', swatch: '#fb7185' },
  { id: 'emerald', name: 'Matrix Mint', overrideColor: '#34d399', swatch: '#34d399' },
  { id: 'violet', name: 'Cosmic Violet', overrideColor: '#a78bfa', swatch: '#a78bfa' },
];

interface SkillKeyboard3DProps {
  selectedCategory: string;
}

const KEY_ROWS: SkillKey[][] = [
  // Row 1: Languages + Frontend
  [
    {
      id: 'python',
      label: 'PY',
      fullName: 'Python',
      category: 'Programming Languages',
      color: '#38bdf8',
      description: 'Core language for FastAPI backends, LangGraph agents, NLP pipelines, and PyTorch deep learning.',
      hotkey: 'p',
    },
    {
      id: 'js',
      label: 'JS',
      fullName: 'JavaScript (ES6+)',
      category: 'Programming Languages',
      color: '#38bdf8',
      description: 'Modern client-side interactivity, async API consumption, and React UI architecture.',
      hotkey: 'j',
    },
    {
      id: 'sql',
      label: 'SQL',
      fullName: 'SQL',
      category: 'Programming Languages',
      color: '#38bdf8',
      description: 'Relational querying, schema design, and analytical data modeling across MySQL and SQLite3.',
      hotkey: 'q',
    },
    {
      id: 'java',
      label: 'JAVA',
      fullName: 'Java',
      category: 'Programming Languages',
      color: '#38bdf8',
      description: 'Object-oriented programming fundamentals and core data structures & algorithms.',
      hotkey: 'a',
    },
    {
      id: 'react',
      label: 'REACT',
      fullName: 'React.js',
      category: 'Frontend Development',
      color: '#818cf8',
      description: 'Component-driven SPAs, responsive state management, and lazy-loaded UI engineering.',
      hotkey: 'r',
    },
    {
      id: 'html',
      label: 'HTML',
      fullName: 'HTML5',
      category: 'Frontend Development',
      color: '#818cf8',
      description: 'Semantic, accessible document structure and SEO metadata markup.',
      hotkey: 'h',
    },
    {
      id: 'css',
      label: 'CSS',
      fullName: 'CSS3',
      category: 'Frontend Development',
      color: '#818cf8',
      description: 'Responsive grid/flexbox layouts, 3D perspective transforms, and smooth animations.',
      hotkey: 'c',
    },
    {
      id: 'tailwind',
      label: 'TW',
      fullName: 'Tailwind CSS',
      category: 'Frontend Development',
      color: '#818cf8',
      description: 'Utility-first styling for consistent dark/light design systems and rapid prototyping.',
      hotkey: 'w',
    },
  ],
  // Row 2: Backend + Databases
  [
    {
      id: 'fastapi',
      label: 'FAST',
      fullName: 'FastAPI',
      category: 'Backend Development',
      color: '#34d399',
      description: 'Async Python REST APIs serving multi-agent pipelines and LLM screening under 2s latency.',
      hotkey: 'f',
      width: 1.35,
    },
    {
      id: 'django',
      label: 'DJGO',
      fullName: 'Django',
      category: 'Backend Development',
      color: '#34d399',
      description: 'Full-stack backend for the Emotion-Based Music Recommendation System with Spotify API.',
      hotkey: 'd',
    },
    {
      id: 'flask',
      label: 'FLSK',
      fullName: 'Flask',
      category: 'Backend Development',
      color: '#34d399',
      description: 'Lightweight Python microservices and rapid model-serving web endpoints.',
      hotkey: 'k',
    },
    {
      id: 'rest',
      label: 'REST',
      fullName: 'REST API Architecture',
      category: 'Backend Development',
      color: '#34d399',
      description: 'Clean JSON contracts, schema validation, authentication, and error handling.',
      hotkey: 'e',
    },
    {
      id: 'mysql',
      label: 'MySQL',
      fullName: 'MySQL',
      category: 'Databases',
      color: '#f59e0b',
      description: 'Relational database storage, normalized schemas, and indexed query execution.',
      hotkey: 'm',
    },
    {
      id: 'sqlite',
      label: 'SQL3',
      fullName: 'SQLite3',
      category: 'Databases',
      color: '#f59e0b',
      description: 'Embedded relational persistence for lightweight full-stack and Python applications.',
      hotkey: '3',
    },
    {
      id: 'mongodb',
      label: 'MGDB',
      fullName: 'MongoDB',
      category: 'Databases',
      color: '#f59e0b',
      description: 'Document-oriented NoSQL storage for flexible schemas and unstructured records.',
      hotkey: 'b',
      width: 1.35,
    },
  ],
  // Row 3: AI & ML + Deep Learning
  [
    {
      id: 'pytorch',
      label: 'PyT',
      fullName: 'PyTorch',
      category: 'AI & Machine Learning',
      color: '#c084fc',
      description: 'Trained ResNet-18 CNN in CropGuard AI across 54,306 PlantVillage leaf images.',
      hotkey: 't',
      width: 1.2,
    },
    {
      id: 'tensorflow',
      label: 'TF',
      fullName: 'TensorFlow',
      category: 'AI & Machine Learning',
      color: '#c084fc',
      description: 'Deep learning pipelines and facial expression classification workflows.',
      hotkey: 'x',
    },
    {
      id: 'sklearn',
      label: 'SKL',
      fullName: 'Scikit-learn',
      category: 'AI & Machine Learning',
      color: '#c084fc',
      description: 'Classical ML modeling, feature preprocessing, and evaluation metrics.',
      hotkey: 's',
    },
    {
      id: 'opencv',
      label: 'CV',
      fullName: 'OpenCV',
      category: 'AI & Machine Learning',
      color: '#c084fc',
      description: 'Real-time webcam frame capture and preprocessing for emotion detection.',
      hotkey: 'v',
    },
    {
      id: 'deepface',
      label: 'DF',
      fullName: 'DeepFace',
      category: 'AI & Machine Learning',
      color: '#c084fc',
      description: 'Facial attribute and emotion recognition powering real-time music recommendations.',
      hotkey: 'o',
    },
    {
      id: 'nlp',
      label: 'NLP',
      fullName: 'Natural Language Processing',
      category: 'AI & Machine Learning',
      color: '#c084fc',
      description: 'Text parsing, skill extraction, semantic similarity, and claim classification.',
      hotkey: 'n',
    },
    {
      id: 'shap',
      label: 'SHAP',
      fullName: 'SHAP (Explainable AI)',
      category: 'AI & Machine Learning',
      color: '#c084fc',
      description: 'Word-level attribution plots in TruthLens for transparent misinformation detection.',
      hotkey: 'i',
      width: 1.2,
    },
  ],
  // Row 4: GenAI & LLM Frameworks + Cloud/Tools
  [
    {
      id: 'langgraph',
      label: 'LG',
      fullName: 'LangGraph Multi-Agent Systems',
      category: 'Generative AI & LLM Frameworks',
      color: '#f472b6',
      description: 'Engineered 8-step stateful multi-agent orchestration with supervisor routing.',
      hotkey: 'l',
      width: 1.25,
    },
    {
      id: 'langchain',
      label: 'LC',
      fullName: 'LangChain',
      category: 'Generative AI & LLM Frameworks',
      color: '#f472b6',
      description: 'Composable prompt chains and RAG context synthesis in CropGuard AI.',
      hotkey: 'z',
    },
    {
      id: 'rag',
      label: 'RAG',
      fullName: 'RAG Architectures',
      category: 'Generative AI & LLM Frameworks',
      color: '#f472b6',
      description: 'Retrieval-augmented generation grounding LLM answers in vector search results.',
      hotkey: 'u',
    },
    {
      id: 'faiss',
      label: 'FAISS',
      fullName: 'FAISS Vector Search',
      category: 'Generative AI & LLM Frameworks',
      color: '#f472b6',
      description: 'Dense semantic similarity indexing with Sentence Transformers embeddings.',
      hotkey: 'y',
    },
    {
      id: 'groq',
      label: 'GROQ',
      fullName: 'Groq AI & LLaMA 3',
      category: 'Generative AI & LLM Frameworks',
      color: '#f472b6',
      description: 'Low-latency LLM inference powering autonomous agents and resume screening.',
      hotkey: 'g',
      width: 1.35,
    },
    {
      id: 'langsmith',
      label: 'LSm',
      fullName: 'LangSmith Tracing',
      category: 'Generative AI & LLM Frameworks',
      color: '#f472b6',
      description: 'Observability, latency profiling, token tracking, and prompt debugging.',
      hotkey: '0',
    },
    {
      id: 'azure',
      label: 'AZR',
      fullName: 'Microsoft Azure',
      category: 'Developer Tools & Cloud',
      color: '#2dd4bf',
      description: 'Evaluated IaaS/PaaS/SaaS AI/ML infrastructure during Infosys Pragati internship.',
      hotkey: '1',
    },
    {
      id: 'docker',
      label: 'DCK',
      fullName: 'Docker Containers',
      category: 'Developer Tools & Cloud',
      color: '#2dd4bf',
      description: 'Containerized deployments and reproducible environments for cloud AI workloads.',
      hotkey: '2',
      width: 1.15,
    },
  ],
  // Row 5: Utility / Tool Spacebar Row
  [
    {
      id: 'git',
      label: 'GIT',
      fullName: 'Git & GitHub',
      category: 'Developer Tools & Cloud',
      color: '#2dd4bf',
      description: 'Version control, branch workflows, code collaboration, and CI-ready repositories.',
      hotkey: '4',
      width: 1.15,
    },
    {
      id: 'hf',
      label: 'HF',
      fullName: 'Hugging Face Spaces',
      category: 'Developer Tools & Cloud',
      color: '#2dd4bf',
      description: 'Production hosting for FastAPI backends, Transformers models, and Streamlit apps.',
      hotkey: '5',
      width: 1.15,
    },
    {
      id: 'spacebar',
      label: 'FULL-STACK · AI ENGINEER',
      fullName: 'End-to-End Engineering Stack',
      category: 'Generative AI & LLM Frameworks',
      color: '#60a5fa',
      description: 'Press any key on your keyboard or click a keycap to inspect verified skills.',
      hotkey: ' ',
      width: 3.6,
    },
    {
      id: 'streamlit',
      label: 'STML',
      fullName: 'Streamlit',
      category: 'Developer Tools & Cloud',
      color: '#2dd4bf',
      description: 'Interactive web UIs for TruthLens, CropGuard AI, and AI Learning Buddy.',
      hotkey: '6',
      width: 1.15,
    },
    {
      id: 'postman',
      label: 'PST',
      fullName: 'Postman',
      category: 'Developer Tools & Cloud',
      color: '#2dd4bf',
      description: 'API endpoint testing, request validation, and REST contract verification.',
      hotkey: '7',
      width: 1.1,
    },
  ],
];

const FLAT_KEYS = KEY_ROWS.flat();

export default function SkillKeyboard3D({ selectedCategory }: SkillKeyboard3DProps) {
  const defaultKey = useMemo(() => FLAT_KEYS[0], []);
  const [activeKey, setActiveKey] = useState<SkillKey>(defaultKey);
  const [pressedId, setPressedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'3d' | 'top'>('3d');
  const [themeId, setThemeId] = useState<string>('rgb');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [showCustomizer, setShowCustomizer] = useState<boolean>(false);
  const [customColor, setCustomColor] = useState<string | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const stageRef = useRef<HTMLDivElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const activeTheme = KEYBOARD_THEMES.find((t) => t.id === themeId) ?? KEYBOARD_THEMES[0];

  const getKeyColor = useCallback(
    (skill: SkillKey) => customColor ?? activeTheme.overrideColor ?? skill.color,
    [customColor, activeTheme.overrideColor]
  );

  // Subtle mechanical key click via Web Audio API (zero audio file downloads)
  const playClickSound = useCallback(() => {
    if (!soundEnabled || typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + 0.045);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.055);
    } catch {
      // Ignore blocked audio contexts
    }
  }, [soundEnabled]);

  // Physical keyboard support (skips inputs/textareas)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const pressedChar = e.key.toLowerCase();
      const matched = FLAT_KEYS.find((k) => k.hotkey === pressedChar);
      if (matched) {
        setActiveKey(matched);
        setPressedId(matched.id);
        playClickSound();
      }
    };

    const onKeyUp = () => {
      setPressedId(null);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [playClickSound]);

  // Mouse parallax tilt on keyboard stage
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (viewMode !== '3d' || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: -py * 12,
      ry: px * 16,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const handlePress = (skill: SkillKey) => {
    setActiveKey(skill);
    setPressedId(skill.id);
    playClickSound();
    window.setTimeout(() => {
      setPressedId((prev) => (prev === skill.id ? null : prev));
    }, 180);
  };

  const activeColor = getKeyColor(activeKey);

  const boardTransform =
    viewMode === 'top'
      ? 'rotateX(0deg) rotateY(0deg) rotateZ(0deg) scale(1)'
      : `rotateX(${44 + tilt.rx}deg) rotateY(${tilt.ry}deg) rotateZ(-8deg) scale(0.98)`;

  return (
    <div className="space-y-6">
      {/* Live Skill Inspector HUD */}
      <div className="glass relative overflow-hidden rounded-2xl border border-border/80 p-5 sm:p-6 transition-all duration-300">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full opacity-25 blur-3xl transition-colors duration-300"
          style={{ backgroundColor: activeColor }}
        />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            {/* Active Keycap Preview */}
            <div
              className="flex h-14 min-w-[3.5rem] shrink-0 items-center justify-center rounded-xl border px-3 font-display text-sm font-bold tracking-wider shadow-lg transition-all duration-200"
              style={{
                borderColor: activeColor,
                color: activeColor,
                backgroundColor: `${activeColor}18`,
                boxShadow: `0 0 22px -4px ${activeColor}66`,
              }}
            >
              {activeKey.id === 'spacebar' ? 'SPACE' : activeKey.label}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-lg font-bold text-foreground">
                  {activeKey.fullName}
                </h3>
                <span
                  className="rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                  style={{
                    borderColor: `${activeColor}55`,
                    color: activeColor,
                    backgroundColor: `${activeColor}14`,
                  }}
                >
                  {activeKey.category}
                </span>
              </div>
              <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed max-w-2xl">
                {activeKey.description}
              </p>
            </div>
          </div>

          {/* 3D View & Customizer Controls */}
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-center shrink-0">
            <button
              type="button"
              onClick={() => setShowCustomizer((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all cursor-pointer ${
                showCustomizer
                  ? 'border-primary bg-primary/15 text-primary'
                  : 'border-border bg-secondary/40 text-foreground hover:border-primary/60 hover:bg-secondary'
              }`}
              title="Customize keycap colors"
            >
              <Palette className="size-3.5" />
              <span>Customize</span>
            </button>
            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              aria-label={soundEnabled ? 'Mute keycap sound' : 'Enable keycap sound'}
              title={soundEnabled ? 'Mute keycap click sound' : 'Enable keycap click sound'}
              className="inline-flex items-center rounded-full border border-border bg-secondary/40 p-1.5 text-muted-foreground transition-all hover:border-primary/60 hover:text-foreground cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="size-3.5 text-primary" /> : <VolumeX className="size-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => setViewMode(viewMode === '3d' ? 'top' : '3d')}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/40 px-3 py-1.5 text-xs font-medium text-foreground transition-all hover:border-primary/60 hover:bg-secondary cursor-pointer"
              title="Toggle 3D perspective or flat top-down view"
            >
              <Eye className="size-3.5 text-primary" />
              <span>{viewMode === '3d' ? 'Top View' : '3D View'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode('3d');
                setTilt({ rx: 0, ry: 0 });
                setActiveKey(defaultKey);
                setThemeId('rgb');
                setCustomColor(null);
              }}
              className="inline-flex items-center gap-1 rounded-full border border-border bg-secondary/40 p-1.5 text-muted-foreground transition-all hover:border-primary/60 hover:text-foreground cursor-pointer"
              aria-label="Reset 3D keyboard view"
              title="Reset view & colors"
            >
              <RotateCcw className="size-3.5" />
            </button>
          </div>
        </div>

        {/* Keycap Customizer Bar */}
        {showCustomizer && (
          <div className="relative mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mr-1">
                Keycap Theme:
              </span>
              {KEYBOARD_THEMES.map((theme) => {
                const isActive = !customColor && themeId === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => {
                      setThemeId(theme.id);
                      setCustomColor(null);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-all cursor-pointer ${
                      isActive
                        ? 'border-primary bg-primary/15 text-foreground'
                        : 'border-border/70 bg-secondary/30 text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <span
                      className="size-2.5 rounded-full shrink-0"
                      style={{ background: theme.swatch }}
                    />
                    <span>{theme.name}</span>
                  </button>
                );
              })}
            </div>
            <label className="inline-flex items-center gap-2 text-[11px] text-muted-foreground cursor-pointer">
              <span>Custom Accent</span>
              <input
                type="color"
                value={customColor ?? activeColor}
                onChange={(e) => setCustomColor(e.target.value)}
                aria-label="Pick custom keycap accent color"
                className="h-6 w-8 cursor-pointer rounded border border-border bg-transparent p-0"
              />
            </label>
          </div>
        )}
      </div>

      {/* Interactive 3D Keyboard Stage */}
      <div
        ref={stageRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="kb-scene relative overflow-x-auto pb-8 pt-4 sm:py-10"
      >
        {/* Ambient PCB Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-64 w-[38rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25 blur-[90px] transition-colors duration-500"
          style={{ backgroundColor: activeColor }}
        />

        <div className="mx-auto min-w-[600px] max-w-[780px] px-4">
          <div
            className="kb-chassis mx-auto rounded-3xl p-4 sm:p-5 transition-transform duration-300 ease-out"
            style={{ transform: boardTransform }}
          >
            {/* Top chassis accent bar */}
            <div className="mb-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-rose-400/80" />
                <span className="size-2 rounded-full bg-amber-400/80" />
                <span className="size-2 rounded-full bg-emerald-400/80" />
                <span className="ml-2 font-mono text-[10px] tracking-widest text-muted-foreground/80">
                  NAMITHA-OS // SKILL-DECK v3.0
                </span>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-[10px] text-primary/90">
                <Sparkles className="size-3" />
                <span>3D MECHANICAL</span>
              </div>
            </div>

            {/* Keyboard Rows */}
            <div className="space-y-2.5 rounded-2xl border border-white/10 bg-black/40 p-3 shadow-inner">
              {KEY_ROWS.map((row, rowIndex) => (
                <div key={rowIndex} className="flex items-stretch justify-between gap-2">
                  {row.map((skill) => {
                    const isSelected = activeKey.id === skill.id;
                    const isPressed = pressedId === skill.id;
                    const keyColor = getKeyColor(skill);
                    const matchesCategory =
                      selectedCategory === 'All' || skill.category === selectedCategory;

                    return (
                      <button
                        key={skill.id}
                        type="button"
                        onMouseEnter={() => setActiveKey(skill)}
                        onFocus={() => setActiveKey(skill)}
                        onClick={() => handlePress(skill)}
                        aria-label={`${skill.fullName} (${skill.category})`}
                        style={{
                          flexGrow: skill.width ?? 1,
                          flexBasis: 0,
                          ['--key-color' as string]: keyColor,
                        }}
                        className={`kb-keycap group relative flex h-12 sm:h-14 flex-col items-center justify-center rounded-xl border text-center transition-all duration-150 cursor-pointer focus:outline-none ${
                          isPressed
                            ? 'kb-keycap-pressed'
                            : isSelected
                              ? 'kb-keycap-active'
                              : ''
                        } ${
                          matchesCategory ? 'opacity-100' : 'opacity-25 hover:opacity-80'
                        }`}
                      >
                        <span
                          className="font-display text-[11px] sm:text-xs font-bold tracking-wider transition-colors"
                          style={{
                            color: isSelected || isPressed ? keyColor : undefined,
                          }}
                        >
                          {skill.label}
                        </span>
                        {skill.hotkey && skill.id !== 'spacebar' && (
                          <span className="mt-0.5 font-mono text-[9px] uppercase text-muted-foreground/60">
                            {skill.hotkey}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Hint */}
      <p className="flex items-center justify-center gap-2 text-center text-xs text-muted-foreground">
        <Keyboard className="size-3.5 text-primary" />
        <span>
          Hover, click, or press matching keys on your physical keyboard to inspect skills · Click any category filter above to highlight keys
        </span>
      </p>
    </div>
  );
}
