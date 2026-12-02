import { buscarElemento } from './dom';

type Tema = 'escuro' | 'claro';

const CHAVE_TEMA = 'tema';

function aplicarTema(tema: Tema, botao: HTMLButtonElement): void {
  document.documentElement.dataset.tema = tema;
  botao.setAttribute('aria-label', tema === 'escuro' ? 'Ativar tema claro' : 'Ativar tema escuro');
}

export function iniciarTema(): void {
  const botao = buscarElemento('#tema', HTMLButtonElement);
  const salvo = localStorage.getItem(CHAVE_TEMA);
  aplicarTema(salvo === 'claro' ? 'claro' : 'escuro', botao);

  botao.addEventListener('click', () => {
    const proximo: Tema = document.documentElement.dataset.tema === 'claro' ? 'escuro' : 'claro';
    aplicarTema(proximo, botao);
    localStorage.setItem(CHAVE_TEMA, proximo);
  });
}
