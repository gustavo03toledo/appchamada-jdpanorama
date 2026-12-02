import { useEffect, useState } from 'react';
import {
  FolderOpen,
  Save,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Database
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';

function isValidDriveFolderInput(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return false;
  if (/\/folders\/([a-zA-Z0-9_-]{15,})/.test(trimmed)) return true;
  if (/[?&]id=([a-zA-Z0-9_-]{15,})/.test(trimmed)) return true;
  if (/^[a-zA-Z0-9_-]{15,}$/.test(trimmed)) return true;
  return false;
}

export function SettingsPage() {
  const {
    config,
    classes,
    lastSyncedAt,
    syncingPilot,
    syncPilotNow,
    refreshConfig
  } = useApp();
  const { toast } = useToast();

  const [pilotFolderUrl, setPilotFolderUrl] = useState('');
  const [outputFolderUrl, setOutputFolderUrl] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (config) {
      setPilotFolderUrl(config.pilotFolderUrl || '');
      setOutputFolderUrl(config.outputFolderUrl || '');
    }
  }, [config]);

  const pilotValid = isValidDriveFolderInput(pilotFolderUrl);
  const outputValid = isValidDriveFolderInput(outputFolderUrl);

  const hasChanges =
    (config?.pilotFolderUrl || '') !== pilotFolderUrl.trim() ||
    (config?.outputFolderUrl || '') !== outputFolderUrl.trim();

  async function handleSave(e) {
    e.preventDefault();
    if (!pilotValid) {
      toast.warning('Cole um link válido da pasta da Lista Piloto no Google Drive.');
      return;
    }
    if (!outputValid) {
      toast.warning('Cole um link válido da pasta onde as chamadas serão salvas.');
      return;
    }

    setSaving(true);
    try {
      await api.saveConfig({
        pilotFolderUrl: pilotFolderUrl.trim(),
        outputFolderUrl: outputFolderUrl.trim()
      });
      await refreshConfig();
      toast.success('Links das pastas salvos com sucesso!');
      // Já sincroniza as turmas da nova pasta automaticamente
      await syncPilotNow({ silent: false });
    } catch (err) {
      toast.error(err.message || 'Não foi possível salvar os links. Verifique o acesso às pastas.');
    } finally {
      setSaving(false);
    }
  }

  const lastSyncFormatted = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    : 'Ainda não sincronizado';

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Ajustes</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Defina as pastas do Google Drive usadas pelo sistema.
        </p>
      </div>

      {/* Formulário de Links do Drive */}
      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5"
      >
        {/* Pasta da Lista Piloto */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FolderOpen className="w-4 h-4 text-blue-600" />
              <span>Pasta da Lista Piloto (Google Drive)</span>
            </label>
            {config?.pilotFolderUrl && (
              <a
                href={config.pilotFolderUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:underline"
              >
                <span>Abrir pasta</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          <input
            type="text"
            value={pilotFolderUrl}
            onChange={(e) => setPilotFolderUrl(e.target.value)}
            placeholder="https://drive.google.com/drive/folders/..."
            className={`w-full px-3.5 py-3 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 ${
              pilotFolderUrl && !pilotValid
                ? 'border-red-300 focus:ring-red-500 bg-red-50/40'
                : 'border-slate-300 focus:ring-slate-900 bg-white'
            }`}
            required
          />

          {pilotFolderUrl && !pilotValid ? (
            <p className="text-xs font-semibold text-red-600 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Esse link não parece ser de uma pasta do Google Drive. Copie o endereço completo da pasta.</span>
            </p>
          ) : (
            <p className="text-xs text-slate-500">
              Pasta com as planilhas das turmas (turmas com "(AEE)" são ignoradas automaticamente).
            </p>
          )}
        </div>

        {/* Pasta de Destino */}
        <div className="space-y-2 pt-3 border-t border-slate-100">
          <div className="flex items-center justify-between gap-2">
            <label className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FolderOpen className="w-4 h-4 text-emerald-600" />
              <span>Pasta de Destino das Chamadas (Google Drive)</span>
            </label>
            {config?.outputFolderUrl && (
              <a
                href={config.outputFolderUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline"
              >
                <span>Abrir pasta</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>

          <input
            type="text"
            value={outputFolderUrl}
            onChange={(e) => setOutputFolderUrl(e.target.value)}
            placeholder="https://drive.google.com/drive/folders/..."
            className={`w-full px-3.5 py-3 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 ${
              outputFolderUrl && !outputValid
                ? 'border-red-300 focus:ring-red-500 bg-red-50/40'
                : 'border-slate-300 focus:ring-slate-900 bg-white'
            }`}
            required
          />

          {outputFolderUrl && !outputValid ? (
            <p className="text-xs font-semibold text-red-600 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Esse link não parece ser de uma pasta do Google Drive.</span>
            </p>
          ) : (
            <p className="text-xs text-slate-500">
              Local onde cada nova planilha mensal de chamada será salva.
            </p>
          )}
        </div>

        {/* Botões de Ação */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => syncPilotNow({ silent: false })}
            disabled={syncingPilot || saving}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-60 text-slate-800 text-sm font-bold transition"
          >
            <RefreshCw className={`w-4 h-4 ${syncingPilot ? 'animate-spin text-blue-600' : ''}`} />
            <span>{syncingPilot ? 'Atualizando turmas...' : 'Atualizar Turmas Agora'}</span>
          </button>

          <button
            type="submit"
            disabled={saving || !pilotValid || !outputValid || !hasChanges}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-500 text-white text-sm font-bold transition"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{saving ? 'Validando e salvando...' : 'Salvar Links'}</span>
          </button>
        </div>
      </form>

      {/* Status da Sincronização e Banco */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">
              {classes.length} {classes.length === 1 ? 'turma ativa sincronizada' : 'turmas ativas sincronizadas'}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              Última atualização: {lastSyncFormatted}
            </p>
          </div>
        </div>

        {config?.dbSpreadsheetUrl && (
          <a
            href={config.dbSpreadsheetUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold shrink-0 transition"
          >
            <Database className="w-3.5 h-3.5" />
            <span>Planilha de Dados</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    </div>
  );
}
