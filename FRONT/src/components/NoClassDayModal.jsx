import { useEffect, useState } from 'react';
import { CalendarOff, X, Loader2, Building2, Users, AlertTriangle } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { formatFullDateLabel, getNearestBusinessDay, getTodayIso, isWeekend } from '../utils/dateUtils';

const QUICK_REASONS = [
  'Feriado',
  'Ponto Facultativo',
  'Reunião Pedagógica',
  'Conselho de Classe',
  'Falta de Água / Energia'
];

export function NoClassDayModal({
  open,
  date,
  className,
  onClose,
  onSuccess
}) {
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState(date || getNearestBusinessDay(getTodayIso()));
  const [reason, setReason] = useState('');
  const [scope, setScope] = useState('TURMA');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setSelectedDate(date || getNearestBusinessDay(getTodayIso()));
      setReason('');
      setScope(className ? 'TURMA' : 'GERAL');
    }
  }, [open, className, date]);

  if (!open) return null;

  const weekend = selectedDate ? isWeekend(selectedDate) : false;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!selectedDate) {
      toast.warning('Escolha a data do Dia Sem Aula.');
      return;
    }
    if (weekend) {
      toast.warning('Fins de semana já não possuem aula. Escolha um dia útil.');
      return;
    }
    if (!reason.trim()) {
      toast.warning('Informe o motivo do Dia Sem Aula.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.setNoClassDay({
        date: selectedDate,
        reason: reason.trim(),
        scope,
        className: scope === 'TURMA' ? className : ''
      });
      toast.success(
        scope === 'GERAL'
          ? 'Dia marcado como Sem Aula para toda a escola.'
          : `Dia marcado como Sem Aula para ${className}.`
      );
      onSuccess?.(res);
      onClose();
    } catch (err) {
      toast.error(err.message || 'Erro ao registrar Dia Sem Aula.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-[1px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <form
        onSubmit={handleSubmit}
        className="bg-white w-full sm:max-w-md max-h-[92vh] flex flex-col rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <CalendarOff className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900">Marcar Dia Sem Aula</h2>
              <p className="text-xs text-slate-500 font-medium">
                {selectedDate ? formatFullDateLabel(selectedDate) : 'Escolha o dia'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            aria-label="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {/* Escolha da Data */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Dia sem aula
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-3.5 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
              required
            />
            {weekend && (
              <p className="mt-1.5 text-xs font-semibold text-amber-800 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>Essa data cai em fim de semana (já não há aula). Escolha um dia útil.</span>
              </p>
            )}
          </div>

          {/* Escopo */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Vale para:
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {className && (
                <button
                  type="button"
                  onClick={() => setScope('TURMA')}
                  className={`p-3 rounded-xl border text-left transition flex flex-col gap-1 ${
                    scope === 'TURMA'
                      ? 'border-amber-500 bg-amber-50 text-amber-900 ring-2 ring-amber-200'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  <span className="text-xs font-bold">Só esta turma</span>
                  <span className="text-[11px] opacity-80 truncate">{className}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setScope('GERAL')}
                className={`p-3 rounded-xl border text-left transition flex flex-col gap-1 ${
                  scope === 'GERAL'
                    ? 'border-amber-500 bg-amber-50 text-amber-900 ring-2 ring-amber-200'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                } ${!className ? 'col-span-2' : ''}`}
              >
                <Building2 className="w-4 h-4" />
                <span className="text-xs font-bold">Escola toda</span>
                <span className="text-[11px] opacity-80">Todas as turmas</span>
              </button>
            </div>
          </div>

          {/* Motivo */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Motivo
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ex: Feriado, Reunião Pedagógica..."
              maxLength={80}
              className="w-full px-3.5 py-3 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-500"
              required
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {QUICK_REASONS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setReason(preset)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium transition"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="px-5 py-4 bg-slate-50 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pb-safe">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="w-full sm:w-auto px-4 py-3 sm:py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 font-semibold text-sm hover:bg-slate-100"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={submitting || weekend || !selectedDate || !reason.trim()}
            className="w-full sm:w-auto px-5 py-3 sm:py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:bg-slate-300 disabled:text-slate-500 text-white font-semibold text-sm flex items-center justify-center gap-2 active:scale-[0.99] transition"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{submitting ? 'Salvando...' : 'Confirmar Sem Aula'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
