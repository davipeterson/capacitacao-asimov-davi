import { describe, expect, it } from 'vitest';
import { inverter } from '../src/historico/acoes';
import type { Acao } from '../src/historico/acoes';
import { Pilha } from '../src/historico/pilha';
import { Prioridade, Status } from '../src/modelos/tipos';
import type { DadosTarefa } from '../src/modelos/tipos';

const tarefa: DadosTarefa = {
  id: '1',
  titulo: 'Teste',
  prioridade: Prioridade.Baixa,
  status: Status.Pendente,
  prazo: null,
  etiquetas: [],
  criadaEm: '2026-12-01T12:00:00.000Z',
};

describe('Pilha', () => {
  it('devolve o último item empilhado', () => {
    const pilha = new Pilha<number>();
    pilha.empilhar(1);
    pilha.empilhar(2);
    expect(pilha.desempilhar()).toBe(2);
    expect(pilha.tamanho).toBe(1);
  });

  it('descarta o item mais antigo ao passar do limite', () => {
    const pilha = new Pilha<number>(2);
    [1, 2, 3].forEach((n) => {
      pilha.empilhar(n);
    });
    expect([pilha.desempilhar(), pilha.desempilhar(), pilha.desempilhar()]).toEqual([
      3,
      2,
      undefined,
    ]);
  });
});

describe('inverter', () => {
  it('troca criar por remover e vice-versa', () => {
    const criar: Acao = { tipo: 'criar', tarefa, posicao: 0 };
    expect(inverter(criar)).toEqual({ tipo: 'remover', tarefa, posicao: 0 });
    expect(inverter(inverter(criar))).toEqual(criar);
  });

  it('alternar status é o próprio inverso', () => {
    const alternar: Acao = { tipo: 'alternar-status', id: '1' };
    expect(inverter(alternar)).toEqual(alternar);
  });
});
