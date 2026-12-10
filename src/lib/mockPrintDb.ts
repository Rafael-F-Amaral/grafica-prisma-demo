// 100% Standalone Zero-DB Mock Store for Gráfica Prisma (Prisma Print OS)
// Backed by in-memory state + localStorage (no external database or auth required).

export interface MockCliente {
  id: string;
  nome_fantasia: string;
  telefone: string | null;
  email: string | null;
  is_empresa: boolean;
  created_at: string;
}

export interface MockClienteResumo {
  cliente_id: string;
  cliente_nome: string;
  telefone: string | null;
  email: string | null;
  is_empresa: boolean;
  total_servicos: number;
  valor_total_gasto: number;
  ultimo_servico_data: string | null;
  ultimo_servico_nome: string | null;
  created_at: string;
}

export interface MockOrdemServico {
  id: string;
  cliente_id: string;
  cliente_nome: string;
  produto_nome: string;
  quantidade: number;
  valor_venda: number;
  custo_producao: number;
  fornecedor: string | null;
  observacao: string | null;
  data_entrega: string | null;
  created_at: string;
}

export interface MockArte {
  id: string;
  cliente_id: string;
  servico_id: string | null;
  storage_path: string;
  created_at: string;
  ordem_servico?: {
    produto_nome: string;
    cliente_nome: string;
    created_at: string;
  } | null;
}

export interface MockFinanceiroItem {
  id: string;
  servico_id: string;
  descricao: string;
  cliente_nome: string;
  valor_venda: number;
  custo_producao: number;
  lucro: number;
  created_at: string;
}

export interface MockPrintDbState {
  mock_clientes: MockCliente[];
  mock_ordens_servico: MockOrdemServico[];
  mock_artes: MockArte[];
  mock_financeiro: MockFinanceiroItem[];
}

export interface DemoSession {
  email: string;
  name: string;
}

const DB_STORAGE_KEY = 'prisma_print_os_db_v1';
const SESSION_STORAGE_KEY = 'prisma_print_os_session_v1';

function isoDaysAgoInCurrentMonth(dayOfMonth: number, hour = 10): string {
  const now = new Date();
  const maxDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const safeDay = Math.min(Math.max(1, dayOfMonth), Math.min(now.getDate(), maxDay));
  return new Date(now.getFullYear(), now.getMonth(), safeDay, hour, 30, 0).toISOString();
}

function isoPreviousMonth(dayOfMonth: number): string {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() - 1, dayOfMonth, 14, 0, 0).toISOString();
}

function buildSeedData(): MockPrintDbState {
  const clientes: MockCliente[] = [
    {
      id: 'cli-01',
      nome_fantasia: 'Padaria Pão Dourado Ltda',
      telefone: '(11) 98412-3301',
      email: 'compras@paodourado.demo',
      is_empresa: true,
      created_at: isoDaysAgoInCurrentMonth(1, 9),
    },
    {
      id: 'cli-02',
      nome_fantasia: 'Clínica Vida Plena',
      telefone: '(19) 99123-4480',
      email: 'marketing@vidaplena.demo',
      is_empresa: true,
      created_at: isoDaysAgoInCurrentMonth(2, 11),
    },
    {
      id: 'cli-03',
      nome_fantasia: 'Mariana Costa Arquitetura',
      telefone: '(11) 97234-8812',
      email: 'mariana@costaarq.demo',
      is_empresa: false,
      created_at: isoDaysAgoInCurrentMonth(3, 15),
    },
    {
      id: 'cli-04',
      nome_fantasia: 'Café Serra Verde',
      telefone: '(31) 98876-5520',
      email: 'contato@cafeserraverde.demo',
      is_empresa: true,
      created_at: isoPreviousMonth(12),
    },
    {
      id: 'cli-05',
      nome_fantasia: 'Academia Pulso Forte',
      telefone: '(21) 99541-1090',
      email: 'adm@pulsoforte.demo',
      is_empresa: true,
      created_at: isoPreviousMonth(18),
    },
    {
      id: 'cli-06',
      nome_fantasia: 'Lucas Ferreira Eventos',
      telefone: '(41) 99655-7744',
      email: 'lucas@ferreiraeventos.demo',
      is_empresa: false,
      created_at: isoDaysAgoInCurrentMonth(4, 10),
    },
    {
      id: 'cli-07',
      nome_fantasia: 'Bistrô Vila Nova',
      telefone: '(11) 98110-2299',
      email: 'gerencia@bistrovilanova.demo',
      is_empresa: true,
      created_at: isoPreviousMonth(22),
    },
    {
      id: 'cli-08',
      nome_fantasia: 'Ótica Horizonte',
      telefone: '(16) 99201-6633',
      email: 'atendimento@oticahorizonte.demo',
      is_empresa: true,
      created_at: isoDaysAgoInCurrentMonth(5, 16),
    },
  ];

  const ordens: MockOrdemServico[] = [
    {
      id: 'os-101',
      cliente_id: 'cli-01',
      cliente_nome: 'Padaria Pão Dourado Ltda',
      produto_nome: 'Banner Lona 440g Promocional (200x100cm)',
      quantidade: 4,
      valor_venda: 480.0,
      custo_producao: 190.0,
      fornecedor: 'Plotter Digital Prisma',
      observacao: 'Acabamento com bastão, corda e ilhós nas 4 pontas.',
      data_entrega: isoDaysAgoInCurrentMonth(6, 18),
      created_at: isoDaysAgoInCurrentMonth(2, 10),
    },
    {
      id: 'os-102',
      cliente_id: 'cli-03',
      cliente_nome: 'Mariana Costa Arquitetura',
      produto_nome: 'Cartões de Visita Couchê 300g Verniz Local',
      quantidade: 1000,
      valor_venda: 260.0,
      custo_producao: 85.0,
      fornecedor: 'Offset Premium Sul',
      observacao: 'Frente e verso 4x4 com laminação fosca e verniz localizado.',
      data_entrega: isoDaysAgoInCurrentMonth(8, 17),
      created_at: isoDaysAgoInCurrentMonth(3, 14),
    },
    {
      id: 'os-103',
      cliente_id: 'cli-07',
      cliente_nome: 'Bistrô Vila Nova',
      produto_nome: 'Embalagens Personalizadas Kraft Delivery',
      quantidade: 500,
      valor_venda: 1450.0,
      custo_producao: 620.0,
      fornecedor: 'Embalagens Brasil',
      observacao: 'Faca especial para caixa de combo, impressão 2 cores.',
      data_entrega: isoDaysAgoInCurrentMonth(12, 16),
      created_at: isoDaysAgoInCurrentMonth(4, 9),
    },
    {
      id: 'os-104',
      cliente_id: 'cli-04',
      cliente_nome: 'Café Serra Verde',
      produto_nome: 'Adesivos Vinil Recorte Rótulo 250g',
      quantidade: 800,
      valor_venda: 390.0,
      custo_producao: 140.0,
      fornecedor: 'Plotter Digital Prisma',
      observacao: 'Vinil fosco resistente à umidade, corte contorno circular.',
      data_entrega: isoDaysAgoInCurrentMonth(10, 15),
      created_at: isoDaysAgoInCurrentMonth(4, 16),
    },
    {
      id: 'os-105',
      cliente_id: 'cli-02',
      cliente_nome: 'Clínica Vida Plena',
      produto_nome: 'Catálogo Institucional 24 Páginas',
      quantidade: 300,
      valor_venda: 2180.0,
      custo_producao: 940.0,
      fornecedor: 'Offset Premium Sul',
      observacao: 'Capa couchê 250g, miolo couchê 150g, dobra e grampo canoa.',
      data_entrega: isoDaysAgoInCurrentMonth(15, 18),
      created_at: isoDaysAgoInCurrentMonth(5, 11),
    },
    {
      id: 'os-106',
      cliente_id: 'cli-05',
      cliente_nome: 'Academia Pulso Forte',
      produto_nome: 'Folders Tri-fold A4 Planos 2026',
      quantidade: 2000,
      valor_venda: 640.0,
      custo_producao: 250.0,
      fornecedor: 'Gráfica Expressa',
      observacao: 'Couchê 170g brilho com 2 vincos.',
      data_entrega: isoDaysAgoInCurrentMonth(14, 17),
      created_at: isoDaysAgoInCurrentMonth(6, 13),
    },
    {
      id: 'os-107',
      cliente_id: 'cli-08',
      cliente_nome: 'Ótica Horizonte',
      produto_nome: 'Adesivos Vitrine Perfurado + Recorte',
      quantidade: 2,
      valor_venda: 720.0,
      custo_producao: 280.0,
      fornecedor: 'Plotter Digital Prisma',
      observacao: 'Instalação agendada em horário comercial.',
      data_entrega: isoDaysAgoInCurrentMonth(18, 16),
      created_at: isoDaysAgoInCurrentMonth(7, 10),
    },
    {
      id: 'os-108',
      cliente_id: 'cli-06',
      cliente_nome: 'Lucas Ferreira Eventos',
      produto_nome: 'Credenciais PVC + Cordão Personalizado',
      quantidade: 250,
      valor_venda: 890.0,
      custo_producao: 340.0,
      fornecedor: 'SublimaTech',
      observacao: 'Impressão frente e verso com furo ovóide.',
      data_entrega: isoPreviousMonth(25),
      created_at: isoPreviousMonth(19),
    },
  ];

  const artes: MockArte[] = [
    {
      id: 'art-201',
      cliente_id: 'cli-01',
      servico_id: 'os-101',
      storage_path: '/artes/arte-banner.svg',
      created_at: isoDaysAgoInCurrentMonth(2, 11),
    },
    {
      id: 'art-202',
      cliente_id: 'cli-03',
      servico_id: 'os-102',
      storage_path: '/artes/arte-cartao.svg',
      created_at: isoDaysAgoInCurrentMonth(3, 15),
    },
    {
      id: 'art-203',
      cliente_id: 'cli-07',
      servico_id: 'os-103',
      storage_path: '/artes/arte-embalagem.svg',
      created_at: isoDaysAgoInCurrentMonth(4, 10),
    },
    {
      id: 'art-204',
      cliente_id: 'cli-04',
      servico_id: 'os-104',
      storage_path: '/artes/arte-adesivo.svg',
      created_at: isoDaysAgoInCurrentMonth(4, 17),
    },
    {
      id: 'art-205',
      cliente_id: 'cli-02',
      servico_id: 'os-105',
      storage_path: '/artes/arte-catalogo.svg',
      created_at: isoDaysAgoInCurrentMonth(5, 12),
    },
    {
      id: 'art-206',
      cliente_id: 'cli-05',
      servico_id: 'os-106',
      storage_path: '/artes/arte-folder.svg',
      created_at: isoDaysAgoInCurrentMonth(6, 14),
    },
  ];

  const financeiro: MockFinanceiroItem[] = ordens.map((os) => ({
    id: `fin-${os.id}`,
    servico_id: os.id,
    descricao: os.produto_nome,
    cliente_nome: os.cliente_nome,
    valor_venda: os.valor_venda,
    custo_producao: os.custo_producao,
    lucro: os.valor_venda - os.custo_producao,
    created_at: os.created_at,
  }));

  return {
    mock_clientes: clientes,
    mock_ordens_servico: ordens,
    mock_artes: artes,
    mock_financeiro: financeiro,
  };
}

let memoryDb: MockPrintDbState | null = null;

function readDb(): MockPrintDbState {
  if (typeof window === 'undefined') {
    if (!memoryDb) memoryDb = buildSeedData();
    return memoryDb;
  }

  if (memoryDb) return memoryDb;

  try {
    const raw = window.localStorage.getItem(DB_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as MockPrintDbState;
      if (parsed && Array.isArray(parsed.mock_clientes) && Array.isArray(parsed.mock_ordens_servico)) {
        memoryDb = parsed;
        return memoryDb;
      }
    }
  } catch {
    // Fallback to seed data if localStorage is unavailable or corrupted
  }

  memoryDb = buildSeedData();
  writeDb(memoryDb);
  return memoryDb;
}

function writeDb(state: MockPrintDbState): void {
  memoryDb = state;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors in demo mode
    }
  }
}

function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

// --- Demo Auth Helpers ---

export function getDemoSession(): DemoSession {
  if (typeof window === 'undefined') {
    return { email: 'contato@prisma-grafica.demo', name: 'Prisma' };
  }
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DemoSession;
      if (parsed?.email) return parsed;
    }
  } catch {
    // ignore
  }
  const defaultSession: DemoSession = { email: 'contato@prisma-grafica.demo', name: 'Prisma' };
  window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(defaultSession));
  return defaultSession;
}

export function signInDemo(email: string): DemoSession {
  const cleanEmail = (email || 'contato@prisma-grafica.demo').trim();
  const prefix = cleanEmail.split('@')[0].replace(/[._-]/g, ' ').trim();
  const name =
    !prefix || prefix.toLowerCase() === 'contato'
      ? 'Prisma'
      : prefix.charAt(0).toUpperCase() + prefix.slice(1);
  const session: DemoSession = { email: cleanEmail, name };
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  }
  return session;
}

export function signOutDemo(): void {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
  }
}

// --- Clientes (mock_clientes) ---

export function countClientes(startIso?: string, endIso?: string): number {
  const db = readDb();
  if (!startIso && !endIso) return db.mock_clientes.length;
  return db.mock_clientes.filter((c) => {
    const t = new Date(c.created_at).getTime();
    if (startIso && t < new Date(startIso).getTime()) return false;
    if (endIso && t > new Date(endIso).getTime()) return false;
    return true;
  }).length;
}

export function listClientesResumo(): MockClienteResumo[] {
  const db = readDb();
  return db.mock_clientes
    .map((c) => {
      const clientServices = db.mock_ordens_servico
        .filter((s) => s.cliente_id === c.id)
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      const total_servicos = clientServices.length;
      const valor_total_gasto = clientServices.reduce((acc, s) => acc + (Number(s.valor_venda) || 0), 0);
      const latest = clientServices[0] || null;
      return {
        cliente_id: c.id,
        cliente_nome: c.nome_fantasia,
        telefone: c.telefone,
        email: c.email,
        is_empresa: c.is_empresa,
        total_servicos,
        valor_total_gasto,
        ultimo_servico_data: latest ? latest.created_at : null,
        ultimo_servico_nome: latest ? latest.produto_nome : null,
        created_at: c.created_at,
      };
    })
    .sort((a, b) => a.cliente_nome.localeCompare(b.cliente_nome, 'pt-BR'));
}

export function createCliente(payload: {
  nome_fantasia: string;
  telefone?: string | null;
  email?: string | null;
  is_empresa?: boolean;
}): MockCliente {
  const db = readDb();
  const novo: MockCliente = {
    id: generateId('cli'),
    nome_fantasia: payload.nome_fantasia.trim(),
    telefone: payload.telefone?.trim() || null,
    email: payload.email?.trim() || null,
    is_empresa: Boolean(payload.is_empresa),
    created_at: new Date().toISOString(),
  };
  writeDb({
    ...db,
    mock_clientes: [novo, ...db.mock_clientes],
  });
  return novo;
}

export function updateCliente(
  id: string,
  payload: {
    nome_fantasia: string;
    telefone?: string | null;
    email?: string | null;
    is_empresa?: boolean;
  }
): MockCliente | null {
  const db = readDb();
  let updated: MockCliente | null = null;
  const nextClientes = db.mock_clientes.map((c) => {
    if (c.id !== id) return c;
    updated = {
      ...c,
      nome_fantasia: payload.nome_fantasia.trim(),
      telefone: payload.telefone?.trim() || null,
      email: payload.email?.trim() || null,
      is_empresa: Boolean(payload.is_empresa),
    };
    return updated;
  });

  if (!updated) return null;

  const nextOrdens = db.mock_ordens_servico.map((os) =>
    os.cliente_id === id ? { ...os, cliente_nome: payload.nome_fantasia.trim() } : os
  );
  const nextFin = db.mock_financeiro.map((f) => {
    const os = nextOrdens.find((o) => o.id === f.servico_id);
    return os ? { ...f, cliente_nome: os.cliente_nome } : f;
  });

  writeDb({
    ...db,
    mock_clientes: nextClientes,
    mock_ordens_servico: nextOrdens,
    mock_financeiro: nextFin,
  });

  return updated;
}

export function deleteCliente(id: string): void {
  const db = readDb();
  writeDb({
    ...db,
    mock_clientes: db.mock_clientes.filter((c) => c.id !== id),
    mock_ordens_servico: db.mock_ordens_servico.filter((s) => s.cliente_id !== id),
    mock_artes: db.mock_artes.filter((a) => a.cliente_id !== id),
    mock_financeiro: db.mock_financeiro.filter((f) => {
      const os = db.mock_ordens_servico.find((o) => o.id === f.servico_id);
      return os ? os.cliente_id !== id : true;
    }),
  });
}

// --- Ordens de Serviço (mock_ordens_servico) ---

export function listOrdensServico(filters?: {
  startIso?: string;
  endIso?: string;
  clienteId?: string;
}): MockOrdemServico[] {
  const db = readDb();
  return db.mock_ordens_servico
    .filter((s) => {
      if (filters?.clienteId && s.cliente_id !== filters.clienteId) return false;
      const t = new Date(s.created_at).getTime();
      if (filters?.startIso && t < new Date(filters.startIso).getTime()) return false;
      if (filters?.endIso && t > new Date(filters.endIso).getTime()) return false;
      return true;
    })
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
}

export function getOrdemServicoById(id: string): MockOrdemServico | null {
  const db = readDb();
  return db.mock_ordens_servico.find((s) => s.id === id) || null;
}

export function createOrdemServico(payload: {
  cliente_id: string;
  produto_nome: string;
  quantidade?: number;
  valor_venda: number;
  custo_producao?: number;
  fornecedor?: string | null;
  observacao?: string | null;
  data_entrega?: string | null;
}): MockOrdemServico {
  const db = readDb();
  const cliente = db.mock_clientes.find((c) => c.id === payload.cliente_id);
  const nowIso = new Date().toISOString();

  const novaOs: MockOrdemServico = {
    id: generateId('os'),
    cliente_id: payload.cliente_id,
    cliente_nome: cliente?.nome_fantasia || 'Cliente Demonstração',
    produto_nome: payload.produto_nome.trim(),
    quantidade: Number(payload.quantidade) || 1,
    valor_venda: Number(payload.valor_venda) || 0,
    custo_producao: Number(payload.custo_producao) || 0,
    fornecedor: payload.fornecedor?.trim() || null,
    observacao: payload.observacao?.trim() || null,
    data_entrega: payload.data_entrega || null,
    created_at: nowIso,
  };

  const novoFin: MockFinanceiroItem = {
    id: `fin-${novaOs.id}`,
    servico_id: novaOs.id,
    descricao: novaOs.produto_nome,
    cliente_nome: novaOs.cliente_nome,
    valor_venda: novaOs.valor_venda,
    custo_producao: novaOs.custo_producao,
    lucro: novaOs.valor_venda - novaOs.custo_producao,
    created_at: nowIso,
  };

  writeDb({
    ...db,
    mock_ordens_servico: [novaOs, ...db.mock_ordens_servico],
    mock_financeiro: [novoFin, ...db.mock_financeiro],
  });

  return novaOs;
}

export function updateOrdemServico(
  id: string,
  payload: {
    cliente_id?: string;
    produto_nome: string;
    quantidade?: number;
    valor_venda: number;
    custo_producao?: number;
    fornecedor?: string | null;
    observacao?: string | null;
    data_entrega?: string | null;
  }
): MockOrdemServico | null {
  const db = readDb();
  let updated: MockOrdemServico | null = null;

  const nextOrdens = db.mock_ordens_servico.map((os) => {
    if (os.id !== id) return os;
    const clienteId = payload.cliente_id || os.cliente_id;
    const cliente = db.mock_clientes.find((c) => c.id === clienteId);
    updated = {
      ...os,
      cliente_id: clienteId,
      cliente_nome: cliente?.nome_fantasia || os.cliente_nome,
      produto_nome: payload.produto_nome.trim(),
      quantidade: Number(payload.quantidade) || 1,
      valor_venda: Number(payload.valor_venda) || 0,
      custo_producao: Number(payload.custo_producao) || 0,
      fornecedor: payload.fornecedor?.trim() || null,
      observacao: payload.observacao?.trim() || null,
      data_entrega: payload.data_entrega || null,
    };
    return updated;
  });

  if (!updated) return null;

  const nextFin = db.mock_financeiro.map((f) => {
    if (f.servico_id !== id || !updated) return f;
    return {
      ...f,
      descricao: updated.produto_nome,
      cliente_nome: updated.cliente_nome,
      valor_venda: updated.valor_venda,
      custo_producao: updated.custo_producao,
      lucro: updated.valor_venda - updated.custo_producao,
    };
  });

  writeDb({
    ...db,
    mock_ordens_servico: nextOrdens,
    mock_financeiro: nextFin,
  });

  return updated;
}

export function deleteOrdemServico(id: string): void {
  const db = readDb();
  writeDb({
    ...db,
    mock_ordens_servico: db.mock_ordens_servico.filter((s) => s.id !== id),
    mock_artes: db.mock_artes.filter((a) => a.servico_id !== id),
    mock_financeiro: db.mock_financeiro.filter((f) => f.servico_id !== id),
  });
}

// --- Artes (mock_artes) ---

export function listArtes(filters?: {
  clienteId?: string;
  servicoId?: string;
  limit?: number;
}): MockArte[] {
  const db = readDb();
  const filtered = db.mock_artes
    .filter((a) => {
      if (filters?.clienteId && a.cliente_id !== filters.clienteId) return false;
      if (filters?.servicoId && a.servico_id !== filters.servicoId) return false;
      return true;
    })
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .map((a) => {
      const os = a.servico_id ? db.mock_ordens_servico.find((s) => s.id === a.servico_id) : null;
      const cli = db.mock_clientes.find((c) => c.id === a.cliente_id);
      return {
        ...a,
        ordem_servico: os
          ? {
              produto_nome: os.produto_nome,
              cliente_nome: os.cliente_nome,
              created_at: os.created_at,
            }
          : {
              produto_nome: 'Arte Avulsa',
              cliente_nome: cli?.nome_fantasia || 'Cliente',
              created_at: a.created_at,
            },
      };
    });

  return filters?.limit ? filtered.slice(0, filters.limit) : filtered;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve) => {
    if (typeof FileReader === 'undefined') {
      resolve('/artes/arte-banner.svg');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        resolve('/artes/arte-banner.svg');
      }
    };
    reader.onerror = () => resolve('/artes/arte-banner.svg');
    reader.readAsDataURL(file);
  });
}

export async function uploadArteFile(
  file: File,
  opts: { cliente_id: string; servico_id?: string | null }
): Promise<MockArte> {
  const dataUrl = await readFileAsDataUrl(file);
  const db = readDb();
  const novaArte: MockArte = {
    id: generateId('art'),
    cliente_id: opts.cliente_id,
    servico_id: opts.servico_id ?? null,
    storage_path: dataUrl,
    created_at: new Date().toISOString(),
  };

  writeDb({
    ...db,
    mock_artes: [novaArte, ...db.mock_artes],
  });

  return novaArte;
}

export function deleteArte(id: string): void {
  const db = readDb();
  writeDb({
    ...db,
    mock_artes: db.mock_artes.filter((a) => a.id !== id),
  });
}

// --- Financeiro (mock_financeiro) ---

export function listFinanceiro(): MockFinanceiroItem[] {
  const db = readDb();
  return [...db.mock_financeiro].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}
