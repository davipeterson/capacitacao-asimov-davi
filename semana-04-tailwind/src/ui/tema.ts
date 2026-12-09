import { buscarElemento } from './dom';

type Tema = 'escuro' | 'claro';

// Mesma chave da semana 3
const CHAVE_TEMA = 'tema';
const COR_DO_NAVEGADOR: Record<Tema, string> = { escuro: '#0f0f10', claro: '#e9e8e5' };

function temaAtual(): Tema {
  return document.documentElement.dataset.tema === 'claro' ? 'claro' : 'escuro';
}

function salvarTema(tema: Tema): void {
  try {
    localStorage.setItem(CHAVE_TEMA, tema);
  } catch {
    // localStorage bloqueado: o tema so nao fica salvo
  }
}

function aplicarTema(tema: Tema, botao: HTMLButtonElement): void {
  document.documentElement.dataset.tema = tema;
  botao.setAttribute(
    'aria-label',
    tema === 'escuro' ? 'Mudar para o tema claro' : 'Mudar para o tema escuro',
  );
  buscarElemento('meta[name="theme-color"]', HTMLMetaElement).content = COR_DO_NAVEGADOR[tema];
}

// O tema salvo ja foi aplicado pelo script no <head>
export function iniciarTema(): void {
  const botao = buscarElemento('#tema', HTMLButtonElement);
  aplicarTema(temaAtual(), botao);

  botao.addEventListener('click', () => {
    const proximo: Tema = temaAtual() === 'escuro' ? 'claro' : 'escuro';
    aplicarTema(proximo, botao);
    salvarTema(proximo);
  });
}
