import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Users,
  ChevronRight,
  RefreshCw,
  AlertCircle,
  UserMinus,
  Calendar
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ClassCardsSkeleton } from '../components/Skeletons';
import { formatFullDateLabel, getNearestBusinessDay } from '../utils/dateUtils';

export function ClassesPage() {
  const navigate = useNavigate();
  const {
    classes,
    initialLoading,
    syncingPilot,
    syncError,
    syncPilotNow
  } = useApp();

  const [search, setSearch] = useState('');

  const suggestedDate = useMemo(() => getNearestBusinessDay(), []);

  const filteredClasses = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return classes;
    return classes.filter((cls) => cls.name.toLowerCase().includes(q));
  }, [classes, search]);

  return (
    <div className="space-y-5">
      {/* Cabeçalho da página */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" />
            <span>{formatFullDateLabel(suggestedDate)}</span>
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            Escolha a turma
          </h1>
        </div>

        {syncingPilot && (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold self-start sm:self-auto">
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            <span>Atualizando Lista Piloto...</span>
          </div>
        )}
      </div>

      {/* Busca rápida (mostra quando há turmas carregadas) */}
      {!initialLoading && classes.length > 4 && (
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar turma (ex: 1º ANO A)..."
            className="w-full pl-11 pr-4 py-3.5 rounded-2xl border border-slate-200 bg-white text-slate-900 text-sm font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
          />
        </div>
      )}

      {/* Alerta de erro de sincronização */}
      {syncError && !initialLoading && classes.length === 0 && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-bold text-red-900">Não foi possível carregar as turmas</h2>
              <p className="text-xs text-red-700 mt-0.5">{syncError}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => syncPilotNow({ silent: false })}
            className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold shrink-0"
          >
            Tentar novamente
          </button>
        </div>
      )}

      {/* Skeleton ou Grid de Cards */}
      {initialLoading ? (
        <ClassCardsSkeleton count={6} />
      ) : filteredClasses.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
          <Users className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-base font-bold text-slate-700">
            {search ? 'Nenhuma turma encontrada para essa busca.' : 'Nenhuma turma disponível.'}
          </p>
          {search ? (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold"
            >
              Limpar busca
            </button>
          ) : (
            <button
              type="button"
              onClick={() => syncPilotNow({ silent: false })}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold"
            >
              Sincronizar Lista Piloto
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {filteredClasses.map((cls) => {
            const activeCount = Math.max(0, (cls.studentCount || 0) - (cls.movedCount || 0));
            return (
              <button
                key={cls.name}
                type="button"
                onClick={() => navigate(`/chamada/${encodeURIComponent(cls.name)}`)}
                className="group text-left bg-white hover:bg-slate-50/80 rounded-2xl border border-slate-200 hover:border-slate-300 shadow-sm hover:shadow p-5 transition active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-slate-900"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-lg font-extrabold text-slate-900 truncate group-hover:text-slate-950">
                      {cls.name}
                    </h2>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        {cls.studentCount} {cls.studentCount === 1 ? 'aluno' : 'alunos'}
                      </span>
                      {cls.movedCount > 0 && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px]">
                          <UserMinus className="w-3 h-3" />
                          {cls.movedCount} mov.
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="w-10 h-10 rounded-xl bg-slate-100 group-hover:bg-slate-900 group-hover:text-white text-slate-600 flex items-center justify-center shrink-0 transition">
                    <ChevronRight className="w-5 h-5" />
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
                  <span className="text-emerald-700">{activeCount} ativos</span>
                  <span className="text-slate-500 group-hover:text-slate-900 transition">
                    Fazer chamada
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
