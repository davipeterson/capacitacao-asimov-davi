import { normalizarEtiquetas, validarTitulo } from '../utils/tarefas';
import { Status, falha, sucesso } from './tipos';
import type { DadosTarefa, DataISO, NovaTarefa, Prioridade, Resultado } from './tipos';

export class Tarefa {
  readonly id: string;
  readonly titulo: string;
  readonly criadaEm: string;
  public prioridade: Prioridade;
  public prazo: DataISO | null;
  public etiquetas: readonly string[];
  private _status: Status;

  /** Privado: toda tarefa nasce por criar() ou restaurar(), então sempre tem título válido. */
  private constructor(dados: DadosTarefa) {
    this.id = dados.id;
    this.titulo = dados.titulo;
    this.criadaEm = dados.criadaEm;
    this.prioridade = dados.prioridade;
    this.prazo = dados.prazo;
    this.etiquetas = dados.etiquetas;
    this._status = dados.status;
  }

  static criar(nova: NovaTarefa): Resultado<Tarefa> {
    const titulo = validarTitulo(nova.titulo);
    if (!titulo.ok) return falha(titulo.erro);

    return sucesso(
      new Tarefa({
        id: crypto.randomUUID(),
        titulo: titulo.valor,
        prioridade: nova.prioridade,
        status: Status.Pendente,
        prazo: nova.prazo ?? null,
        etiquetas: normalizarEtiquetas((nova.etiquetas ?? []).join(' ')),
        criadaEm: new Date().toISOString(),
      }),
    );
  }

  /** Recria a tarefa a partir de dados já validados (localStorage ou histórico). */
  static restaurar(dados: DadosTarefa): Tarefa {
    return new Tarefa(dados);
  }

  get status(): Status {
    return this._status;
  }

  get concluida(): boolean {
    return this._status === Status.Concluida;
  }

  alternarStatus(): void {
    this._status = this.concluida ? Status.Pendente : Status.Concluida;
  }

  toJSON(): DadosTarefa {
    return {
      id: this.id,
      titulo: this.titulo,
      prioridade: this.prioridade,
      status: this._status,
      prazo: this.prazo,
      etiquetas: this.etiquetas,
      criadaEm: this.criadaEm,
    };
  }
}
