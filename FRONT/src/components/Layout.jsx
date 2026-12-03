import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  ClipboardCheck,
  Table2,
  FileText,
  CalendarRange,
  Settings,
  RefreshCw,
  CheckCircle2
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const NAV_ITEMS = [
  { to: '/', label: 'Chamada', icon: ClipboardCheck, end: true },
  { to: '/mensal', label: 'Grade', icon: Table2 },
  { to: '/atestados', label: 'Atestados', icon: FileText },
  { to: '/meses', label: 'Meses', icon: CalendarRange },
  { to: '/config', label: 'Ajustes', icon: Settings }
];

export function Layout() {
  const { syncingPilot, syncPilotNow, lastSyncedAt } = useApp();
  const location = useLocation();

  // Na tela de chamada individual de uma turma no mobile, ocultamos a barra de navegação
  // inferior para dar espaço total à barra fixa de resumo + botão Salvar Chamada.
  const isAttendanceDetail = location.pathname.startsWith('/chamada/');

  const syncTimeLabel = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit'
      })
    : '';

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50 print:bg-white">
      {/* Sidebar Desktop */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-slate-900 text-white border-r border-slate-800">
        <div className="px-6 py-5 border-b border-slate-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <ClipboardCheck className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-bold leading-tight truncate">Chamada Escolar</h1>
            <p className="text-xs text-slate-400 truncate">EM Jardim Panorama</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold transition ${
                  isActive
                    ? 'bg-white/10 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Indicador discreto de sincronização no Desktop */}
        <div className="p-4 border-t border-slate-800">
          <button
            type="button"
            onClick={() => syncPilotNow({ silent: false })}
            disabled={syncingPilot}
            className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition disabled:opacity-60"
          >
            <span className="flex items-center gap-2 truncate">
              {syncingPilot ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-400 shrink-0" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              )}
              <span className="truncate">
                {syncingPilot
                  ? 'Atualizando turmas...'
                  : syncTimeLabel
                    ? `Sincronizado ${syncTimeLabel}`
                    : 'Sincronizar turmas'}
              </span>
            </span>
          </button>
        </div>
      </aside>

      {/* Cabeçalho Mobile */}
      <header className="no-print lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-4 h-14 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0">
            <ClipboardCheck className="w-4 h-4" />
          </div>
          <span className="font-bold text-slate-900 text-base truncate">Chamada Escolar</span>
        </div>

        {/* Indicador discreto de sincronização no Mobile */}
        <button
          type="button"
          onClick={() => syncPilotNow({ silent: false })}
          disabled={syncingPilot}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 transition disabled:opacity-70"
          title="Sincronizar Lista Piloto"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${syncingPilot ? 'animate-spin text-blue-600' : 'text-emerald-600'}`}
          />
          <span className="hidden xs:inline">
            {syncingPilot ? 'Atualizando...' : 'Atualizar'}
          </span>
        </button>
      </header>

      {/* Conteúdo Principal */}
      <main
        className={`flex-1 lg:pl-64 print:pl-0 print:pb-0 min-w-0 ${
          isAttendanceDetail ? 'pb-28 lg:pb-24' : 'pb-20 lg:pb-8'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 print-container">
          <Outlet />
        </div>
      </main>

      {/* Barra Inferior Mobile */}
      {!isAttendanceDetail && (
        <nav className="no-print lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 bottom-bar-safe">
          <div className="grid grid-cols-5 h-16">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition ${
                    isActive ? 'text-slate-900' : 'text-slate-400 hover:text-slate-600'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div
                      className={`px-3 py-1 rounded-full transition ${
                        isActive ? 'bg-slate-900 text-white' : ''
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span>{label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </div>
  );
}
