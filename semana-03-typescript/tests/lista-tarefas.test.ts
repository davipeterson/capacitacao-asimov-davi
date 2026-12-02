import { beforeEach, describe, expect, it } from 'vitest';
import type { Armazenamento } from '../src/armazenamento/armazenamento-local';
import { Prioridade, Status } from '../src/modelos/tipos';
import type { DadosTarefa } from '../src/modelos/tipos';
import { ListaTarefas } from '../src/servicos/lista-tarefas';

class ArmazenamentoMemoria implements Armazenamento<DadosTarefa> {
  dados: DadosTarefa[] = [];
  carregar(): DadosTarefa[] {
    return [...this.dados];
  }
  salvar(itens: readonly DadosTarefa[]): void {
    this.dados = [...itens];
  }
}

const titulos = (lista: ListaTarefas): string[] => lista.listar().map((t) => t.titulo);

describe('ListaTarefas', () => {
  let armazenamento: ArmazenamentoMemoria;
  let lista: ListaTarefas;

  beforeEach(() => {
    armazenamento = new ArmazenamentoMemoria();
    lista = new ListaTarefas(armazenamento);
  });

  it('cria, conclui e remove salvando a cada mudança', () => {
    const criada = lista.criar({ titulo: 'Gravar vídeo', prioridade: Prioridade.Alta });
    if (!criada.ok) throw new Error(criada.erro);
    expect(armazenamento.dados).toHaveLength(1);

    lista.alternarStatus(criada.valor.id);
    expect(armazenamento.dados[0]?.status).toBe(Status.Concluida);

    lista.remover(criada.valor.id);
    expect(armazenamento.dados).toEqual([]);
  });

  it('não registra nada quando a tarefa é inválida ou não existe', () => {
    expect(lista.criar({ titulo: 'x', prioridade: Prioridade.Baixa }).ok).toBe(false);
    expect(lista.remover('inexistente')).toBe(false);
    expect(lista.alternarStatus('inexistente')).toBe(false);
    expect(lista.podeDesfazer).toBe(false);
  });

  it('lista pendentes primeiro, por prazo e depois por prioridade', () => {
    lista.criar({ titulo: 'Sem prazo alta', prioridade: Prioridade.Alta });
    lista.criar({ titulo: 'Prazo longe', prioridade: Prioridade.Baixa, prazo: '2026-12-20' });
    const feita = lista.criar({
      titulo: 'Já feita',
      prioridade: Prioridade.Alta,
      prazo: '2026-12-02',
    });
    lista.criar({ titulo: 'Prazo perto', prioridade: Prioridade.Baixa, prazo: '2026-12-02' });
    if (feita.ok) lista.alternarStatus(feita.valor.id);

    expect(titulos(lista)).toEqual(['Prazo perto', 'Prazo longe', 'Sem prazo alta', 'Já feita']);
  });

  it('desfaz e refaz uma remoção, devolvendo a tarefa ao mesmo lugar', () => {
    lista.criar({ titulo: 'Primeira', prioridade: Prioridade.Media });
    const segunda = lista.criar({ titulo: 'Segunda', prioridade: Prioridade.Media });
    if (!segunda.ok) throw new Error(segunda.erro);
    const antes = armazenamento.dados.map((t) => t.titulo);

    lista.remover(segunda.valor.id);
    lista.desfazer();
    expect(armazenamento.dados.map((t) => t.titulo)).toEqual(antes);

    lista.refazer();
    expect(armazenamento.dados.map((t) => t.titulo)).toEqual(['Primeira']);
  });

  it('desfaz conclusão e criação em ordem inversa', () => {
    const criada = lista.criar({ titulo: 'Estudar', prioridade: Prioridade.Baixa });
    if (!criada.ok) throw new Error(criada.erro);
    lista.alternarStatus(criada.valor.id);

    lista.desfazer();
    expect(lista.listar()[0]?.status).toBe(Status.Pendente);
    lista.desfazer();
    expect(lista.total).toBe(0);
    expect(lista.desfazer()).toBe(false);
  });

  it('uma ação nova limpa o refazer', () => {
    lista.criar({ titulo: 'Primeira', prioridade: Prioridade.Baixa });
    lista.desfazer();
    lista.criar({ titulo: 'Outra', prioridade: Prioridade.Baixa });
    expect(lista.podeRefazer).toBe(false);
  });

  it('filtra por etiqueta e lista as etiquetas usadas', () => {
    lista.criar({
      titulo: 'Prova de redes',
      prioridade: Prioridade.Alta,
      etiquetas: ['faculdade'],
    });
    lista.criar({ titulo: 'Reunião', prioridade: Prioridade.Baixa, etiquetas: ['asimov'] });

    expect(lista.etiquetas).toEqual(['asimov', 'faculdade']);
    expect(
      lista.listar({ status: 'todas', etiqueta: 'asimov', busca: '' }).map((t) => t.titulo),
    ).toEqual(['Reunião']);
  });

  it('recupera as tarefas já salvas', () => {
    lista.criar({ titulo: 'Persistida', prioridade: Prioridade.Media });
    expect(titulos(new ListaTarefas(armazenamento))).toEqual(['Persistida']);
  });
});
