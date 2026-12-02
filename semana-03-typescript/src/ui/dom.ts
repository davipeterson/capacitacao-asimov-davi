type Construtor<T> = abstract new (...args: never[]) => T;

/** Busca um elemento e confere o tipo dele: se o HTML mudar, o erro aparece na hora, não depois. */
export function buscarElemento<T extends Element>(
  seletor: string,
  tipo: Construtor<T>,
  raiz: ParentNode = document,
): T {
  const elemento = raiz.querySelector(seletor);
  if (!(elemento instanceof tipo)) {
    throw new Error(`Elemento ${seletor} não encontrado ou de tipo inesperado.`);
  }
  return elemento;
}
