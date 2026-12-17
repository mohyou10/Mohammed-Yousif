import React from 'react';
import { Link } from 'react-router-dom';
import { SettingsView } from '../components/settings/SettingsView';
import { Settings, Moon, Sun, Database } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SettingsPage: React.FC = () => {
  const { theme, palette, toggleTheme } = useApp();

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Banner */}
      <div className="bg-theme-card border border-theme rounded-sm p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-sm bg-theme-elevated border border-theme text-[11px] font-mono-sport text-accent uppercase tracking-wider mb-2">
            <Settings className="w-3.5 h-3.5" />
            Athlete Profile &amp; Theme Creator
          </div>
          <h1 className="text-2xl font-black font-display text-theme-primary uppercase tracking-tight">
            Account &amp; Personalization Settings
          </h1>
          <p className="text-xs text-theme-secondary mt-1 max-w-2xl">
            Customize your personal color theme (Dark/Light + any accent color), update your playing position and dossier, or manage stored training data.
          </p>
        </div>

        {/* Active Theme Indicator */}
        <div className="flex items-center gap-2 text-xs font-mono-sport">
          <button
            type="button"
            onClick={toggleTheme}
            className="px-3.5 py-2 rounded-sm bg-theme-elevated border border-theme hover:border-accent text-theme-primary flex items-center gap-2 transition-colors cursor-pointer"
          >
            <span
              className="w-3 h-3 rounded-xs border border-theme"
              style={{ backgroundColor: palette.accent }}
            />
            {theme === 'dark' ? (
              <>
                <Moon className="w-3.5 h-3.5 text-accent" />
                <span>
                  Theme: <strong>Dark Mode</strong>
                </span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5 text-accent" />
                <span>
                  Theme: <strong>Light Mode</strong>
                </span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Central Media Manager Navigation Card */}
      <div className="bg-theme-card border border-theme hover:border-accent rounded-sm p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xs bg-accent-soft text-accent border border-accent flex items-center justify-center shrink-0">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-mono-sport uppercase font-bold text-accent">
              CENTRAL MEDIA DATABASE &amp; VALIDATION ENGINE
            </div>
            <h3 className="text-base font-bold font-display text-theme-primary uppercase">
              PROME Media Manager &amp; Audit
            </h3>
            <p className="text-xs text-theme-secondary mt-0.5">
              Inspect exercise covers, test YouTube playback inside PROME, run batch verification, and edit video URLs across all drills.
            </p>
          </div>
        </div>

        <Link
          to="/media-manager"
          className="px-4 py-2 btn-accent font-mono-sport text-xs uppercase rounded-xs shrink-0"
        >
          Open Media Manager →
        </Link>
      </div>

      {/* Main Settings Component */}
      <SettingsView />
    </div>
  );
};
