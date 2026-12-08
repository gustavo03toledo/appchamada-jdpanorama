import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api } from '../services/api';
import { useToast } from './ToastContext';
import { isAeeClass } from '../utils/dateUtils';

const STORAGE_KEY = 'chamada_escolar_cache_v1';

const AppContext = createContext(null);

function loadLocalSnapshot() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveLocalSnapshot(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignora limite de storage
  }
}

export function AppProvider({ children }) {
  const { toast } = useToast();
  const cached = loadLocalSnapshot();

  const [config, setConfig] = useState(cached?.config || null);
  const [months, setMonths] = useState(cached?.months || []);
  const [classes, setClasses] = useState(() =>
    (cached?.classes || []).filter((c) => !isAeeClass(c.name))
  );
  const [noClassDays, setNoClassDays] = useState(cached?.noClassDays || []);
  const [lastSyncedAt, setLastSyncedAt] = useState(cached?.lastSyncedAt || '');

  const [initialLoading, setInitialLoading] = useState(!cached?.classes?.length);
  const [syncingPilot, setSyncingPilot] = useState(false);
  const [syncError, setSyncError] = useState('');

  const hasBootstrapped = useRef(false);

  const persistSnapshot = useCallback((next) => {
    saveLocalSnapshot({
      config: next.config ?? null,
      months: next.months ?? [],
      classes: next.classes ?? [],
      noClassDays: next.noClassDays ?? [],
      lastSyncedAt: next.lastSyncedAt ?? ''
    });
  }, []);

  /**
   * Atualiza turmas e alunos diretamente da Pasta da Lista Piloto no Google Drive.
   */
  const syncPilotNow = useCallback(
    async ({ silent = false } = {}) => {
      setSyncingPilot(true);
      setSyncError('');
      try {
        const pilotData = await api.syncPilot();
        const nextClasses = (pilotData?.classes || []).filter((c) => !isAeeClass(c.name));
        const syncedAt = pilotData?.syncedAt || new Date().toISOString();

        setClasses(nextClasses);
        setLastSyncedAt(syncedAt);

        setConfig((prev) => {
          const updated = prev ? { ...prev, lastSyncAt: syncedAt } : prev;
          saveLocalSnapshot({
            config: updated,
            months: loadLocalSnapshot()?.months || [],
            classes: nextClasses,
            noClassDays: loadLocalSnapshot()?.noClassDays || [],
            lastSyncedAt: syncedAt
          });
          return updated;
        });

        if (!silent) {
          toast.success(
            `Lista Piloto sincronizada (${nextClasses.length} ${nextClasses.length === 1 ? 'turma' : 'turmas'}).`
          );
        }
        return pilotData;
      } catch (err) {
        setSyncError(err.message);
        if (!silent) {
          toast.error(err.message || 'Erro ao sincronizar a Lista Piloto.');
        }
        return null;
      } finally {
        setSyncingPilot(false);
      }
    },
    [toast]
  );

  /**
   * Recarrega meses disponíveis.
   */
  const refreshMonths = useCallback(async () => {
    const list = await api.listMonths();
    setMonths(list || []);
    const snap = loadLocalSnapshot() || {};
    saveLocalSnapshot({ ...snap, months: list || [] });
    return list || [];
  }, []);

  /**
   * Recarrega Dias Sem Aula.
   */
  const refreshNoClassDays = useCallback(async () => {
    const list = await api.listNoClassDays();
    setNoClassDays(list || []);
    const snap = loadLocalSnapshot() || {};
    saveLocalSnapshot({ ...snap, noClassDays: list || [] });
    return list || [];
  }, []);

  /**
   * Recarrega configurações.
   */
  const refreshConfig = useCallback(async () => {
    const cfg = await api.getConfig();
    setConfig(cfg);
    const snap = loadLocalSnapshot() || {};
    saveLocalSnapshot({ ...snap, config: cfg });
    return cfg;
  }, []);

  /**
   * Bootstrap ao abrir o app:
   * 1) Carrega rapidamente config, meses, turmas (cache do banco) e dias sem aula.
   * 2) Em seguida, sincroniza a Lista Piloto no Google Drive em segundo plano
   *    com indicador discreto para não travar o usuário.
   */
  useEffect(() => {
    if (hasBootstrapped.current) return;
    hasBootstrapped.current = true;

    let cancelled = false;

    async function bootstrap() {
      setSyncError('');
      try {
        const [cfg, monthsList, pilotCached, noClassList] = await Promise.all([
          api.getConfig(),
          api.listMonths(),
          api.listClasses(),
          api.listNoClassDays()
        ]);

        if (cancelled) return;

        const loadedClasses = (pilotCached?.classes || []).filter((c) => !isAeeClass(c.name));
        const syncedAt = pilotCached?.syncedAt || cfg?.lastSyncAt || '';

        setConfig(cfg);
        setMonths(monthsList || []);
        setClasses(loadedClasses);
        setNoClassDays(noClassList || []);
        setLastSyncedAt(syncedAt);
        setInitialLoading(false);

        persistSnapshot({
          config: cfg,
          months: monthsList || [],
          classes: loadedClasses,
          noClassDays: noClassList || [],
          lastSyncedAt: syncedAt
        });

        // Sincronização automática da Lista Piloto em background apenas se a última sync tiver > 30 minutos
        // (evita congestionar o servidor do Apps Script a cada abertura de tela; o botão Atualizar continua imediato)
        const lastSyncMs = syncedAt ? Date.parse(syncedAt) : 0;
        const staleMs = 30 * 60 * 1000;
        if (!lastSyncMs || Date.now() - lastSyncMs > staleMs) {
          syncPilotNow({ silent: true });
        }
      } catch (err) {
        if (cancelled) return;
        setInitialLoading(false);
        setSyncError(err.message);
        toast.error(err.message || 'Erro ao carregar dados iniciais.');
      }
    }

    bootstrap();

    return () => {
      cancelled = true;
    };
  }, [persistSnapshot, syncPilotNow, toast]);

  return (
    <AppContext.Provider
      value={{
        config,
        months,
        classes,
        noClassDays,
        lastSyncedAt,
        initialLoading,
        syncingPilot,
        syncError,
        syncPilotNow,
        refreshMonths,
        refreshNoClassDays,
        refreshConfig
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp deve ser usado dentro de AppProvider.');
  return ctx;
}
