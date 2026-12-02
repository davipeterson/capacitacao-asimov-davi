import './estilos.css';
import { ArmazenamentoLocal } from './armazenamento/armazenamento-local';
import { ehDadosTarefa, ehStatus } from './modelos/validacao';
import { ListaTarefas } from './servicos/lista-tarefas';
import { buscarElemento } from './ui/dom';
import { lerNovaTarefa } from './ui/formulario';
import { criarBotaoEtiqueta, criarItem } from './ui/render';
import { iniciarTema } from './ui/tema';
import { FILTROS_INICIAIS } from './utils/filtros';
import type { FiltroStatus, Filtros } from './utils/filtros';
import { Status } from './modelos/tipos';
import { hojeISO } from './utils/tarefas';

const lista = new ListaTarefas(new ArmazenamentoLocal('tarefas', ehDadosTarefa));
let filtros: Filtros = { ...FILTROS_INICIAIS };

const formulario = buscarElemento('#nova', HTMLFormElement);
const campoTitulo = buscarElemento('#titulo', HTMLInputElement);
const erro = buscarElemento('#erro', HTMLParagraphElement);
const busca = buscarElemento('#busca', HTMLInputElement);
const botaoDesfazer = buscarElemento('#desfazer', HTMLButtonElement);
const botaoRefazer = buscarElemento('#refazer', HTMLButtonElement);
const filtroEtiquetas = buscarElemento('#filtro-etiquetas', HTMLDivElement);
const listaHtml = buscarElemento('#lista', HTMLUListElement);
const vazio = buscarElemento('#vazio', HTMLParagraphElement);
const resumo = buscarElemento('#resumo', HTMLParagraphElement);
const modelo = buscarElemento('#modelo-tarefa', HTMLTemplateElement);

function lerFiltroStatus(valor: string): FiltroStatus {
  return ehStatus(valor) ? valor : 'todas';
}

function renderizar(): void {
  const hoje = hojeISO();
  const tarefas = lista.listar(filtros);
  const pendentes = lista.listar({ ...FILTROS_INICIAIS, status: Status.Pendente }).length;

  listaHtml.replaceChildren(
    ...tarefas.map((tarefa) =>
      criarItem(tarefa, hoje, modelo, {
        alternar: (id) => {
          lista.alternarStatus(id);
          renderizar();
        },
        remover: (id) => {
          lista.remover(id);
          renderizar();
        },
      }),
    ),
  );

  filtroEtiquetas.replaceChildren(
    ...lista.etiquetas.map((etiqueta) =>
      criarBotaoEtiqueta(etiqueta, filtros.etiqueta === etiqueta, (clicada) => {
        filtros = { ...filtros, etiqueta: filtros.etiqueta === clicada ? null : clicada };
        renderizar();
      }),
    ),
  );

  vazio.hidden = tarefas.length > 0;
  vazio.textContent =
    lista.total === 0
      ? 'Nenhuma tarefa ainda. Adicione a primeira acima.'
      : 'Nenhuma tarefa com esses filtros.';
  resumo.textContent = `${lista.total} tarefas · ${pendentes} pendentes`;
  botaoDesfazer.disabled = !lista.podeDesfazer;
  botaoRefazer.disabled = !lista.podeRefazer;
}

formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();
  const nova = lerNovaTarefa(new FormData(formulario));
  const criada = nova.ok ? lista.criar(nova.valor) : nova;

  if (!criada.ok) {
    erro.textContent = criada.erro;
    campoTitulo.setAttribute('aria-invalid', 'true');
    campoTitulo.focus();
    return;
  }

  erro.textContent = '';
  campoTitulo.removeAttribute('aria-invalid');
  formulario.reset();
  campoTitulo.focus();
  renderizar();
});

busca.addEventListener('input', () => {
  filtros = { ...filtros, busca: busca.value };
  renderizar();
});

document.querySelectorAll<HTMLInputElement>('input[name="status"]').forEach((opcao) => {
  opcao.addEventListener('change', () => {
    filtros = { ...filtros, status: lerFiltroStatus(opcao.value) };
    renderizar();
  });
});

botaoDesfazer.addEventListener('click', () => {
  lista.desfazer();
  renderizar();
});

botaoRefazer.addEventListener('click', () => {
  lista.refazer();
  renderizar();
});

/** Ctrl+Z desfaz e Ctrl+Shift+Z refaz, mas dentro de um campo de texto o atalho continua sendo do campo. */
document.addEventListener('keydown', (evento) => {
  const digitando = evento.target instanceof HTMLInputElement && evento.target.type !== 'checkbox';
  if (!(evento.ctrlKey || evento.metaKey) || evento.key.toLowerCase() !== 'z' || digitando) return;

  evento.preventDefault();
  if (evento.shiftKey) lista.refazer();
  else lista.desfazer();
  renderizar();
});

iniciarTema();
renderizar();
