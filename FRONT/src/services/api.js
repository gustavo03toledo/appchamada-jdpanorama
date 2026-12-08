/**
 * Camada de integração HTTP com o backend Google Apps Script (Web App).
 * Usa POST com Content-Type: text/plain;charset=utf-8 para evitar bloqueios de CORS preflight.
 */

const DEFAULT_API_URL = import.meta.env.VITE_API_URL || '';

function getApiUrl() {
  const url = String(DEFAULT_API_URL).trim();
  if (!url) {
    throw new Error(
      'URL da API não configurada. Defina a variável VITE_API_URL no arquivo .env ou na Vercel.'
    );
  }
  return url;
}

/**
 * Executa uma requisição GET ao Apps Script (ações de leitura).
 */
async function requestGet(action, params = {}) {
  const baseUrl = getApiUrl();
  const query = new URLSearchParams({ action });

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, String(value));
    }
  });

  let response;
  try {
    response = await fetch(`${baseUrl}?${query.toString()}`, {
      method: 'GET',
      redirect: 'follow'
    });
  } catch (err) {
    throw new Error('Sem conexão com o servidor. Verifique sua internet e tente novamente.');
  }

  return parseApiResponse(response);
}

/**
 * Executa uma requisição POST com text/plain para evitar preflight CORS no Apps Script.
 */
async function requestPost(action, payload = {}) {
  const baseUrl = getApiUrl();

  let response;
  try {
    response = await fetch(baseUrl, {
      method: 'POST',
      redirect: 'follow',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify({ action, payload })
    });
  } catch (err) {
    throw new Error('Não foi possível conectar ao servidor. Verifique sua internet e tente novamente.');
  }

  return parseApiResponse(response);
}

async function parseApiResponse(response) {
  let text = '';
  try {
    text = await response.text();
  } catch {
    throw new Error('Resposta inválida do servidor.');
  }

  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error(
      'O servidor retornou uma resposta inesperada. Verifique se a Web App do Apps Script está publicada como "Qualquer pessoa".'
    );
  }

  if (!json.ok) {
    const error = new Error(json.error || 'Ocorreu um erro ao processar a solicitação.');
    error.code = json.code || 'API_ERROR';
    throw error;
  }

  return json.data;
}

export const api = {
  ping: () => requestGet('ping'),

  // Configurações
  getConfig: () => requestGet('getConfig'),
  saveConfig: (payload) => requestPost('saveConfig', payload),

  // Lista Piloto (Turmas e Alunos)
  syncPilot: (folderUrlOrId) =>
    requestPost('syncPilot', folderUrlOrId ? { folderUrl: folderUrlOrId } : {}),
  listClasses: ({ forceSync = false } = {}) =>
    requestGet('listClasses', { forceSync: forceSync ? 'true' : '' }),

  // Planilhas Mensais
  listMonths: () => requestGet('listMonths'),
  createMonth: (monthKey, options = {}) =>
    requestPost('createMonth', { monthKey, ...options }),
  syncMonthStudents: (monthKey) =>
    requestPost('syncMonthStudents', { monthKey }),
  repairMonthFromPilot: (monthKey, options = {}) =>
    requestPost('repairMonthFromPilot', { monthKey, ...options }),

  // Frequência / Chamada
  getAttendance: (monthKey, className) =>
    requestGet('getAttendance', { monthKey, className }),
  getAllMonthAttendance: (monthKey) =>
    requestGet('getAllMonthAttendance', { monthKey }),
  saveAttendance: (payload) => requestPost('saveAttendance', payload),

  // Dias Sem Aula
  listNoClassDays: (filters = {}) => requestGet('listNoClassDays', filters),
  setNoClassDay: (payload) => requestPost('setNoClassDay', payload),
  removeNoClassDay: (payload) => requestPost('removeNoClassDay', payload),

  // Atestados
  listCertificates: (filters = {}) => requestGet('listCertificates', filters),
  addCertificate: (payload) => requestPost('addCertificate', payload),
  deleteCertificate: (payload) => requestPost('deleteCertificate', payload)
};
