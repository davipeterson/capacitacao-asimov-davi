import { buscarElemento } from './dom';

export function iniciarMenu(): void {
  const botao = buscarElemento('#abrir-menu', HTMLButtonElement);
  const menu = buscarElemento('#menu', HTMLElement);

  function definirAberto(aberto: boolean): void {
    menu.toggleAttribute('data-aberto', aberto);
    botao.setAttribute('aria-expanded', String(aberto));
    botao.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
  }

  botao.addEventListener('click', () => {
    definirAberto(!menu.hasAttribute('data-aberto'));
  });

  menu.addEventListener('click', (evento) => {
    if (evento.target instanceof Element && evento.target.closest('a')) definirAberto(false);
  });

  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && menu.hasAttribute('data-aberto')) {
      definirAberto(false);
      botao.focus();
    }
  });
}
