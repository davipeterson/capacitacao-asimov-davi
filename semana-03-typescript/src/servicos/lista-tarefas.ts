import type { Armazenamento } from '../armazenamento/armazenamento-local';
import { inverter } from '../historico/acoes';
import type { Acao } from '../historico/acoes';
import { Pilha } from '../historico/pilha';
import { Tarefa } from '../modelos/tarefa';
import { Status } from '../modelos/tipos';
import type { DadosTarefa, NovaTarefa, Resultado } from '../modelos/tipos';
import { FILTROS_INICIAIS, criarFiltro, listarEtiquetas } from '../utils/filtros';
import type { Filtros } from '../utils/filtros';
import {
  filtrarPorStatus,
  garantirExaustivo,
  ordenarPorPrazo,
  ordenarPorPrioridade,
} from '../utils/tarefas';

export class ListaTarefas {
  private tarefas: Tarefa[];
  private readonly pilhaDesfazer = new Pilha<Acao>();
  private readonly pilhaRefazer = new Pilha<Acao>();

  constructor(private readonly armazenamento: Armazenamento<DadosTarefa>) {
    this.tarefas = armazenamento.carregar().map((dados) => Tarefa.restaurar(dados));
  }

  /** Pendentes primeiro; dentro de cada grupo, o prazo mais próximo e depois a maior prioridade. */
  listar(filtros: Filtros = FILTROS_INICIAIS): Tarefa[] {
    const ordenadas = ordenarPorPrazo(
      ordenarPorPrioridade(this.tarefas.filter(criarFiltro(filtros))),
    );
    return [
      ...filtrarPorStatus(ordenadas, Status.Pendente),
      ...filtrarPorStatus(ordenadas, Status.Concluida),
    ];
  }

  get total(): number {
    return this.tarefas.length;
  }

  get etiquetas(): string[] {
    return listarEtiquetas(this.tarefas);
  }

  get podeDesfazer(): boolean {
    return this.pilhaDesfazer.tamanho > 0;
  }

  get podeRefazer(): boolean {
    return this.pilhaRefazer.tamanho > 0;
  }

  criar(nova: NovaTarefa): Resultado<Tarefa> {
    const resultado = Tarefa.criar(nova);
    if (resultado.ok)
      this.registrar({ tipo: 'criar', tarefa: resultado.valor.toJSON(), posicao: 0 });
    return resultado;
  }

  alternarStatus(id: string): boolean {
    if (!this.tarefas.some((tarefa) => tarefa.id === id)) return false;
    this.registrar({ tipo: 'alternar-status', id });
    return true;
  }

  remover(id: string): boolean {
    const posicao = this.tarefas.findIndex((tarefa) => tarefa.id === id);
    const tarefa = this.tarefas[posicao];
    if (tarefa === undefined) return false;
    this.registrar({ tipo: 'remover', tarefa: tarefa.toJSON(), posicao });
    return true;
  }

  desfazer(): boolean {
    return this.moverHistorico(this.pilhaDesfazer, this.pilhaRefazer);
  }

  refazer(): boolean {
    return this.moverHistorico(this.pilhaRefazer, this.pilhaDesfazer);
  }

  /** Toda ação nova limpa o "refazer", como em qualquer editor. */
  private registrar(acao: Acao): void {
    this.aplicar(acao);
    this.pilhaDesfazer.empilhar(acao);
    this.pilhaRefazer.limpar();
  }

  private moverHistorico(origem: Pilha<Acao>, destino: Pilha<Acao>): boolean {
    const acao = origem.desempilhar();
    if (acao === undefined) return false;
    this.aplicar(origem === this.pilhaDesfazer ? inverter(acao) : acao);
    destino.empilhar(acao);
    return true;
  }

  private aplicar(acao: Acao): void {
    switch (acao.tipo) {
      case 'criar':
        this.tarefas.splice(acao.posicao, 0, Tarefa.restaurar(acao.tarefa));
        break;
      case 'remover':
        this.tarefas = this.tarefas.filter((tarefa) => tarefa.id !== acao.tarefa.id);
        break;
      case 'alternar-status':
        this.tarefas.find((tarefa) => tarefa.id === acao.id)?.alternarStatus();
        break;
      default:
        garantirExaustivo(acao);
    }
    this.armazenamento.salvar(this.tarefas.map((tarefa) => tarefa.toJSON()));
  }
}
