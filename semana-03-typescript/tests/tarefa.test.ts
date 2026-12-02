import { describe, expect, it } from 'vitest';
import { Tarefa } from '../src/modelos/tarefa';
import { Prioridade, Status } from '../src/modelos/tipos';

describe('Tarefa', () => {
  it('nasce pendente, com título limpo e etiquetas normalizadas', () => {
    const resultado = Tarefa.criar({
      titulo: '  Revisar PR  ',
      prioridade: Prioridade.Alta,
      etiquetas: ['#Asimov', 'asimov'],
    });

    expect(resultado.ok).toBe(true);
    if (!resultado.ok) return;
    expect(resultado.valor.titulo).toBe('Revisar PR');
    expect(resultado.valor.status).toBe(Status.Pendente);
    expect(resultado.valor.prazo).toBeNull();
    expect(resultado.valor.etiquetas).toEqual(['asimov']);
  });

  it('não é criada com título inválido', () => {
    expect(Tarefa.criar({ titulo: ' ', prioridade: Prioridade.Baixa })).toEqual({
      ok: false,
      erro: 'O título precisa de ao menos 3 letras.',
    });
  });

  it('alterna entre pendente e concluída', () => {
    const resultado = Tarefa.criar({ titulo: 'Gravar vídeo', prioridade: Prioridade.Media });
    if (!resultado.ok) throw new Error(resultado.erro);
    const tarefa = resultado.valor;

    tarefa.alternarStatus();
    expect(tarefa.concluida).toBe(true);
    tarefa.alternarStatus();
    expect(tarefa.status).toBe(Status.Pendente);
  });

  it('vai e volta do JSON sem perder dados', () => {
    const resultado = Tarefa.criar({
      titulo: 'Entregar semana 3',
      prioridade: Prioridade.Alta,
      prazo: '2026-12-01',
    });
    if (!resultado.ok) throw new Error(resultado.erro);

    const dados = resultado.valor.toJSON();
    expect(Tarefa.restaurar(dados).toJSON()).toEqual(dados);
  });
});
