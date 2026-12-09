import { cssParaRgb, nivelWcag, razaoContraste } from './contraste';
import { PARES, type ParDeCores } from './pares';

function criarLinha(par: ParDeCores, modelo: HTMLTemplateElement): DocumentFragment {
  const linha = modelo.content.cloneNode(true);
  if (!(linha instanceof DocumentFragment)) throw new Error('Modelo de linha invalido.');
  const amostra = linha.querySelector('[data-amostra]');
  const nome = linha.querySelector('[data-nome]');
  if (!amostra || !nome) throw new Error('Modelo de linha incompleto.');
  amostra.className += ` ${par.classes}`;
  nome.textContent = `${par.papel}: ${par.texto} sobre ${par.fundo}`;
  return linha;
}

// Mede a cor pintada pelo navegador, nao o valor do arquivo
function medir(linha: Element): void {
  const amostra = linha.querySelector('[data-amostra]');
  const razao = linha.querySelector('[data-razao]');
  const nivel = linha.querySelector('[data-nivel]');
  if (!amostra || !razao || !nivel) return;

  const estilo = getComputedStyle(amostra);
  const texto = cssParaRgb(estilo.color);
  const fundo = cssParaRgb(estilo.backgroundColor);
  if (!texto || !fundo) return;

  const valor = razaoContraste(texto, fundo);
  const resultado = nivelWcag(valor);
  razao.textContent = `${valor.toFixed(2).replace('.', ',')}:1`;
  nivel.textContent = resultado;
  nivel.classList.toggle('badge-ativo', resultado === 'AA' || resultado === 'AAA');
}

export function iniciarMedidor(): void {
  const modelo = document.querySelector('#modelo-par');
  if (!(modelo instanceof HTMLTemplateElement)) return;

  for (const tema of ['escuro', 'claro'] as const) {
    const lista = document.querySelector(`[data-pares="${tema}"]`);
    if (!lista) continue;
    for (const par of PARES[tema]) lista.append(criarLinha(par, modelo));
  }

  document.querySelectorAll('[data-par]').forEach(medir);
}
