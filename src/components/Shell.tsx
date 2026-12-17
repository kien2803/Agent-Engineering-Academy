import { useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useProgress, progressSnapshot } from '../store/useProgress';
import { useLang } from '../store/useLang';
import { curriculum } from '../engine/curriculum';
import { isModuleUnlocked, moduleCompletion } from '../engine/progress';
import { T } from '../engine/i18n';
import { Icon, type IconName } from './Icon';

const NAV: { to: string; label: string; icon: IconName; end?: boolean }[] = [
  { to: '/', label: 'Dashboard', icon: 'dashboard', end: true },
  { to: '/path', label: 'Learning Path', icon: 'path' },
  { to: '/project', label: 'Project Workspace', icon: 'project' },
  { to: '/lab', label: 'Engineering Lab', icon: 'lab' },
  { to: '/knowledge', label: 'Knowledge Center', icon: 'knowledge' },
  { to: '/progress', label: 'Progress', icon: 'progress' },
];

export function Shell() {
  const theme = useProgress(s => s.theme);
  const toggleTheme = useProgress(s => s.toggleTheme);
  const lang = useLang(s => s.lang);
  const setLang = useLang(s => s.setLang);
  const snap = useProgress(progressSnapshot);
  const loc = useLocation();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <div className="shell">
      <nav className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Icon name="project" size={16} />
          </div>
          <div>
            <div className="name">Agent Engineering Academy</div>
            <div className="sub">project-based learning</div>
          </div>
        </div>
        {NAV.map(n => (
          <NavLink key={n.to} to={n.to} end={n.end}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <span className="ico"><Icon name={n.icon} size={15} /></span>{n.label}
          </NavLink>
        ))}
        <div className="nav-section">Modules</div>
        {curriculum.map(m => {
          const done = moduleCompletion(m, snap);
          const unlocked = isModuleUnlocked(m, snap);
          return (
            <NavLink key={m.id} to={`/module/${m.id}`}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              style={{ opacity: unlocked ? 1 : 0.45 }}>
              <span className="ico">
                <Icon name={unlocked ? (done === 1 ? 'check' : 'module') : 'lock'} size={14} />
              </span>
              <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {m.index}. {T(lang, m.title, m.titleEn).split(' ').slice(0, 3).join(' ')}
              </span>
              {unlocked && done > 0 && <span className="nav-mod-progress">{Math.round(done * 100)}%</span>}
            </NavLink>
          );
        })}
        <div className="sidebar-footer">
          <div className="row" style={{ marginBottom: 6, alignItems: 'center' }}>
            <span className="small dim" style={{ marginRight: 4 }}>
              {T(lang, 'Ngôn ngữ', 'Language')}
            </span>
            <button className={lang === 'vi' ? 'primary small' : 'ghost small'} onClick={() => setLang('vi')}>VI</button>
            <button className={lang === 'en' ? 'primary small' : 'ghost small'} onClick={() => setLang('en')}>EN</button>
          </div>
          <button className="ghost small" onClick={toggleTheme}>
            {theme === 'dark' ? 'Light theme' : 'Dark theme'}
          </button>
        </div>
      </nav>
      <main className="main" key={loc.pathname}>
        <Outlet />
      </main>
    </div>
  );
}
