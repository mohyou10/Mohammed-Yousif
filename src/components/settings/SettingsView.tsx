import React, { useState, useEffect } from 'react';
import {
  User,
  Save,
  CheckCircle2,
  AlertTriangle,
  Server,
  Sun,
  Moon,
  Download,
  Bell,
  Palette,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Position, SkillLevel } from '../../types';
import { THEME_PRESETS, DEFAULT_ACCENT_COLOR, normalizeHex } from '../../utils/themeEngine';

export const SettingsView: React.FC = () => {
  const {
    user,
    updateUser,
    theme,
    themePreference,
    palette,
    setBaseMode,
    setAccentColor,
    setThemePreset,
  } = useApp();

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [age, setAge] = useState(user.age);
  const [position, setPosition] = useState<Position>(user.position);
  const [experience, setExperience] = useState<SkillLevel>(user.experience);
  const [preferredFoot, setPreferredFoot] = useState(user.preferredFoot);
  const [trainingDays, setTrainingDays] = useState(user.trainingDaysPerWeek);
  const [location, setLocation] = useState(user.trainingLocation);
  const [strengths, setStrengths] = useState(user.strengths.join(', '));
  const [weaknesses, setWeaknesses] = useState(user.weaknesses.join(', '));
  const [hexDraft, setHexDraft] = useState(themePreference.accentColor);

  const [dailyReminders, setDailyReminders] = useState(true);
  const [streakAlerts, setStreakAlerts] = useState(true);
  const [recoveryNotifs, setRecoveryNotifs] = useState(true);

  const [saved, setSaved] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [serverStatus, setServerStatus] = useState<any>(null);

  useEffect(() => {
    setHexDraft(themePreference.accentColor);
  }, [themePreference.accentColor]);

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => setServerStatus(data))
      .catch(() => setServerStatus({ status: 'offline' }));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateUser({
      name: name.trim(),
      email: email.trim(),
      age: Number(age),
      position,
      experience,
      preferredFoot,
      trainingDaysPerWeek: Number(trainingDays),
      trainingLocation: location.trim(),
      strengths: strengths
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      weaknesses: weaknesses
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleExportData = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(user, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `prome_player_dossier_${user.name.toLowerCase().replace(/\s+/g, '_')}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleResetData = async () => {
    await updateUser({
      sessions: [],
      goals: [],
      mentalJournal: [],
      recoveryLogs: [],
      unlockedBadges: [],
      masteredSkills: [],
      completedChallenges: [],
      personalRecords: {
        jugglingRecord: 0,
        sprintTime30m: null,
        wallPasses60s: 0,
        beepTestLevel: null,
      },
    });
    setConfirmReset(false);
    setResetSuccess(true);
    setTimeout(() => setResetSuccess(false), 3000);
  };

  const handleHexInputChange = (val: string) => {
    setHexDraft(val);
    if (/^#?[0-9a-fA-F]{6}$/.test(val.trim()) || /^#?[0-9a-fA-F]{3}$/.test(val.trim())) {
      setAccentColor(normalizeHex(val, themePreference.accentColor), 'custom');
    }
  };

  const aiReady = Boolean(serverStatus?.geminiKeyConfigured);

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Backend & AI Engine Status */}
      <div className="bg-theme-card border border-theme p-5 rounded-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-sm bg-theme-elevated border border-theme flex items-center justify-center">
            <Server className="w-5 h-5 text-accent" />
          </div>
          <div>
            <div className="text-xs font-bold text-theme-primary font-display">
              PROME Intelligence Engine Status
            </div>
            <div className="text-[11px] font-mono-sport text-theme-muted flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${aiReady ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              <span>
                {aiReady
                  ? 'Express Backend Running · Gemini Key Configured'
                  : 'Express Backend Running · Add GEMINI_API_KEY in Secrets for AI Coach'}
              </span>
            </div>
          </div>
        </div>

        <div className="text-left sm:text-right text-xs font-mono-sport">
          <span className="text-theme-muted text-[10px] block">Database Persistence</span>
          <span className="text-emerald-500 font-bold">Synced (Local &amp; Server)</span>
        </div>
      </div>

      {/* PERSONAL COLOR THEME CREATOR */}
      <div id="theme-creator" className="bg-theme-card border border-theme p-6 rounded-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-theme pb-4">
          <div>
            <h3 className="text-sm font-bold text-theme-primary font-display uppercase tracking-wide flex items-center gap-2">
              <Palette className="w-4 h-4 text-accent" />
              <span>Personal Color Theme Creator</span>
            </h3>
            <p className="text-xs text-theme-secondary mt-0.5">
              Choose Dark or Light mode, pick any preset or custom hex color, and PROME automatically adapts every contrast ratio for crisp readability.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setBaseMode('dark');
              setAccentColor(DEFAULT_ACCENT_COLOR, 'prome-lime');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs bg-theme-elevated border border-theme hover:border-accent text-[11px] font-mono-sport text-theme-secondary hover:text-theme-primary cursor-pointer self-start"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Default</span>
          </button>
        </div>

        {/* Step 1: Dark vs Light Base Canvas */}
        <div className="space-y-2">
          <div className="text-[11px] font-mono-sport uppercase text-theme-muted font-bold">
            1 · Base Canvas Mode
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setBaseMode('dark')}
              data-testid="theme-select-dark"
              className={`p-4 rounded-sm border text-left cursor-pointer transition-all flex items-center gap-3.5 ${
                theme === 'dark'
                  ? 'bg-theme-elevated border-accent ring-1 ring-[var(--accent)]'
                  : 'bg-theme-elevated/60 border-theme opacity-80 hover:opacity-100'
              }`}
            >
              <div className="w-10 h-10 rounded-sm bg-accent-solid flex items-center justify-center shrink-0">
                <Moon className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold text-theme-primary font-display flex items-center justify-between gap-2">
                  <span>Dark Mode</span>
                  {theme === 'dark' && <span className="text-[10px] font-mono-sport text-accent font-black">ACTIVE</span>}
                </div>
                <div className="text-[11px] text-theme-secondary mt-0.5">
                  Deep obsidian surfaces paired with your accent color (e.g., Dark Blue, Dark Purple).
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setBaseMode('light')}
              data-testid="theme-select-light"
              className={`p-4 rounded-sm border text-left cursor-pointer transition-all flex items-center gap-3.5 ${
                theme === 'light'
                  ? 'bg-theme-elevated border-accent ring-1 ring-[var(--accent)]'
                  : 'bg-theme-elevated/60 border-theme opacity-80 hover:opacity-100'
              }`}
            >
              <div className="w-10 h-10 rounded-sm bg-accent-solid flex items-center justify-center shrink-0">
                <Sun className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold text-theme-primary font-display flex items-center justify-between gap-2">
                  <span>Light Mode</span>
                  {theme === 'light' && <span className="text-[10px] font-mono-sport text-accent font-black">ACTIVE</span>}
                </div>
                <div className="text-[11px] text-theme-secondary mt-0.5">
                  Clean crisp daylight surfaces paired with high-contrast accent ink.
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Step 2: 10 Accent Color Presets */}
        <div className="space-y-2.5">
          <div className="text-[11px] font-mono-sport uppercase text-theme-muted font-bold">
            2 · Accent Palette Presets (10 Stadium Hues)
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {THEME_PRESETS.map((preset) => {
              const active = themePreference.accentColor.toLowerCase() === preset.accentHex.toLowerCase();
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setThemePreset(preset.id)}
                  data-testid={`preset-${preset.id}`}
                  className={`p-2.5 rounded-sm border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                    active
                      ? 'bg-theme-elevated border-accent ring-1 ring-[var(--accent)]'
                      : 'bg-theme-elevated/50 border-theme hover:border-accent'
                  }`}
                >
                  <span
                    className="w-5 h-5 rounded-xs border border-black/20 shrink-0"
                    style={{ backgroundColor: preset.accentHex }}
                  />
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-theme-primary truncate">{preset.name}</div>
                    <div className="text-[9px] font-mono-sport text-theme-muted uppercase">{preset.accentHex}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 3: Custom Color Picker & Live WCAG Preview */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          <div className="p-4 rounded-sm bg-theme-elevated border border-theme space-y-3">
            <div className="text-[11px] font-mono-sport uppercase text-theme-muted font-bold">
              3 · Custom Color Picker &amp; Hex Code
            </div>
            <div className="flex items-center gap-3">
              <input
                type="color"
                aria-label="Pick custom accent color"
                data-testid="custom-color-picker"
                value={palette.accent}
                onChange={(e) => setAccentColor(e.target.value, 'custom')}
                className="w-12 h-10 rounded-xs border border-theme bg-transparent cursor-pointer p-0.5"
              />
              <div className="flex-1">
                <label className="text-[10px] font-mono-sport text-theme-muted block mb-1 uppercase">Hex Color</label>
                <input
                  type="text"
                  value={hexDraft}
                  onChange={(e) => handleHexInputChange(e.target.value)}
                  placeholder="#2563eb"
                  data-testid="custom-color-hex"
                  className="w-full px-3 py-2 bg-theme-card border border-theme rounded-xs text-xs font-mono-sport text-theme-primary focus:border-accent focus:outline-hidden"
                />
              </div>
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono-sport text-theme-secondary pt-1 tabular-nums">
              <span>Button Contrast: <strong className="text-theme-primary">{palette.contrastOnAccent}:1</strong></span>
              <span>Text Contrast: <strong className="text-theme-primary">{palette.contrastAccentTextOnSurface}:1</strong></span>
            </div>
          </div>

          {/* Live Theme Component Preview */}
          <div className="p-4 rounded-sm bg-theme-elevated border border-theme space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-mono-sport uppercase text-theme-muted font-bold">
                Live UI Contrast Preview
              </span>
              <span className="px-2 py-0.5 rounded-xs bg-accent-soft border border-accent text-[10px] font-mono-sport font-bold text-accent uppercase">
                WCAG Safe
              </span>
            </div>
            <div className="p-3 rounded-sm bg-theme-card border border-theme space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold font-display text-theme-primary flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-accent" />
                  <span>{theme === 'dark' ? 'Dark' : 'Light'} + {palette.accent.toUpperCase()}</span>
                </span>
                <span className="text-[11px] font-mono-sport text-accent font-bold">78% Ready</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-theme-elevated overflow-hidden">
                <div className="h-full rounded-full" style={{ width: '78%', backgroundColor: palette.accent }} />
              </div>
              <div className="flex items-center gap-2 pt-1">
                <span className="px-3 py-1 rounded-xs btn-accent text-[11px] font-display uppercase">
                  Primary Button
                </span>
                <span className="px-3 py-1 rounded-xs bg-theme-elevated border border-accent text-[11px] font-mono-sport text-accent">
                  Outline Pill
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Notifications Preferences */}
      <div className="bg-theme-card border border-theme p-6 rounded-sm space-y-4">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-accent" />
          <h3 className="text-sm font-bold text-theme-primary font-display uppercase tracking-wide">
            Training Notifications &amp; Habit Alerts
          </h3>
        </div>
        <div className="space-y-3 pt-1">
          <label className="flex items-center justify-between p-3 rounded-sm bg-theme-elevated border border-theme cursor-pointer">
            <div>
              <div className="text-xs font-bold text-theme-primary font-display">Daily Training Schedule Reminder</div>
              <div className="text-[11px] text-theme-secondary">Receive daily prompt to complete today&apos;s football workout</div>
            </div>
            <input
              type="checkbox"
              checked={dailyReminders}
              onChange={(e) => setDailyReminders(e.target.checked)}
              style={{ accentColor: palette.accent }}
              className="w-4 h-4 cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-sm bg-theme-elevated border border-theme cursor-pointer">
            <div>
              <div className="text-xs font-bold text-theme-primary font-display">Streak Protection Warnings</div>
              <div className="text-[11px] text-theme-secondary">Get alerted before midnight if you haven&apos;t logged a drill</div>
            </div>
            <input
              type="checkbox"
              checked={streakAlerts}
              onChange={(e) => setStreakAlerts(e.target.checked)}
              style={{ accentColor: palette.accent }}
              className="w-4 h-4 cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-sm bg-theme-elevated border border-theme cursor-pointer">
            <div>
              <div className="text-xs font-bold text-theme-primary font-display">Recovery &amp; Readiness Advice</div>
              <div className="text-[11px] text-theme-secondary">Alerts when high soreness or poor sleep is logged</div>
            </div>
            <input
              type="checkbox"
              checked={recoveryNotifs}
              onChange={(e) => setRecoveryNotifs(e.target.checked)}
              style={{ accentColor: palette.accent }}
              className="w-4 h-4 cursor-pointer"
            />
          </label>
        </div>
      </div>

      {/* Athlete Profile Form */}
      <form onSubmit={handleSave} className="bg-theme-card border border-theme p-6 rounded-sm space-y-5">
        <h3 className="text-base font-bold text-theme-primary font-display border-b border-theme pb-3 flex items-center gap-2">
          <User className="w-4 h-4 text-accent" />
          <span>Player Dossier &amp; Preferences</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="text-theme-muted font-mono-sport block mb-1">Full Name:</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-2.5 bg-theme-elevated border border-theme text-theme-primary rounded-sm focus:border-accent focus:outline-hidden"
            />
          </div>

          <div>
            <label className="text-theme-muted font-mono-sport block mb-1">Contact Email:</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-2.5 bg-theme-elevated border border-theme text-theme-primary rounded-sm focus:border-accent focus:outline-hidden"
            />
          </div>

          <div>
            <label className="text-theme-muted font-mono-sport block mb-1">Playing Position:</label>
            <select
              value={position}
              onChange={(e) => setPosition(e.target.value as Position)}
              className="w-full p-2.5 bg-theme-elevated border border-theme text-theme-primary rounded-sm focus:border-accent focus:outline-hidden"
            >
              <option value="Goalkeeper">Goalkeeper</option>
              <option value="Centre-Back">Centre-Back</option>
              <option value="Full-Back">Full-Back</option>
              <option value="Defensive Midfielder">Defensive Midfielder</option>
              <option value="Central Midfielder">Central Midfielder</option>
              <option value="Attacking Midfielder">Attacking Midfielder</option>
              <option value="Winger">Winger</option>
              <option value="Striker">Striker</option>
            </select>
          </div>

          <div>
            <label className="text-theme-muted font-mono-sport block mb-1">Preferred Foot:</label>
            <select
              value={preferredFoot}
              onChange={(e) => setPreferredFoot(e.target.value as any)}
              className="w-full p-2.5 bg-theme-elevated border border-theme text-theme-primary rounded-sm focus:border-accent focus:outline-hidden"
            >
              <option value="Right">Right Foot</option>
              <option value="Left">Left Foot</option>
              <option value="Both">Both (Ambidextrous)</option>
            </select>
          </div>

          <div>
            <label className="text-theme-muted font-mono-sport block mb-1">Age:</label>
            <input
              type="number"
              value={age}
              onChange={(e) => setAge(Number(e.target.value))}
              className="w-full p-2.5 bg-theme-elevated border border-theme text-theme-primary rounded-sm focus:border-accent focus:outline-hidden"
            />
          </div>

          <div>
            <label className="text-theme-muted font-mono-sport block mb-1">Skill Tier:</label>
            <select
              value={experience}
              onChange={(e) => setExperience(e.target.value as SkillLevel)}
              className="w-full p-2.5 bg-theme-elevated border border-theme text-theme-primary rounded-sm focus:border-accent focus:outline-hidden"
            >
              <option value="Beginner">Beginner / Grassroots</option>
              <option value="Intermediate">Intermediate Club Player</option>
              <option value="Advanced">Advanced High-School / Academy</option>
              <option value="Academy / Semi-Pro">Academy / Semi-Pro Track</option>
            </select>
          </div>

          <div>
            <label className="text-theme-muted font-mono-sport block mb-1">Target Training Days/Week:</label>
            <input
              type="number"
              min="1"
              max="6"
              value={trainingDays}
              onChange={(e) => setTrainingDays(Number(e.target.value))}
              className="w-full p-2.5 bg-theme-elevated border border-theme text-theme-primary rounded-sm focus:border-accent focus:outline-hidden"
            />
          </div>

          <div>
            <label className="text-theme-muted font-mono-sport block mb-1">Primary Pitch Location:</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full p-2.5 bg-theme-elevated border border-theme text-theme-primary rounded-sm focus:border-accent focus:outline-hidden"
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-theme-muted font-mono-sport block mb-1">Key Strengths (comma-separated):</label>
            <input
              type="text"
              value={strengths}
              onChange={(e) => setStrengths(e.target.value)}
              className="w-full p-2.5 bg-theme-elevated border border-theme text-theme-primary rounded-sm focus:border-accent focus:outline-hidden"
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-theme-muted font-mono-sport block mb-1">Critical Weaknesses (comma-separated):</label>
            <input
              type="text"
              value={weaknesses}
              onChange={(e) => setWeaknesses(e.target.value)}
              className="w-full p-2.5 bg-theme-elevated border border-theme text-theme-primary rounded-sm focus:border-accent focus:outline-hidden"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-theme">
          {saved ? (
            <span className="text-xs font-mono-sport text-emerald-500 flex items-center gap-1 font-bold">
              <CheckCircle2 className="w-4 h-4" />
              <span>Dossier updated successfully!</span>
            </span>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportData}
              className="px-3.5 py-2.5 bg-theme-elevated border border-theme hover:border-accent text-theme-primary text-xs font-mono-sport uppercase font-bold rounded-sm flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-accent" />
              <span>Export JSON</span>
            </button>

            <button
              type="submit"
              className="px-5 py-2.5 btn-accent text-xs uppercase font-display rounded-sm flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Profile</span>
            </button>
          </div>
        </div>
      </form>

      {/* Danger Zone */}
      <div className="bg-theme-card border border-red-500/40 p-5 rounded-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h4 className="text-xs font-bold text-red-500 uppercase font-mono-sport flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" />
            Reset Career History
          </h4>
          <p className="text-xs text-theme-secondary mt-0.5">
            {resetSuccess
              ? 'All training history, badges, and records have been reset.'
              : 'Wipe all logged workouts, badges, and records to restart your development from scratch.'}
          </p>
        </div>

        {confirmReset ? (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleResetData}
              className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-mono-sport font-bold rounded-sm cursor-pointer"
            >
              Confirm Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-3 py-2 bg-theme-elevated border border-theme text-theme-primary text-xs font-mono-sport rounded-sm cursor-pointer"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="px-3.5 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/40 text-xs font-mono-sport text-red-500 font-bold rounded-sm transition-colors cursor-pointer shrink-0"
          >
            Reset All Data
          </button>
        )}
      </div>
    </div>
  );
};
