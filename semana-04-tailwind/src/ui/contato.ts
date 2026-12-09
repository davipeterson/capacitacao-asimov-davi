import { buscarElemento } from './dom';

export interface Mensagem {
  nome: string;
  email: string;
  mensagem: string;
}

const DESTINO = 'davipeter7@gmail.com';

export function montarMailto({ nome, email, mensagem }: Mensagem): string {
  const assunto = `Contato pelo portfolio: ${nome.trim()}`;
  const corpo = `${mensagem.trim()}\n\n${nome.trim()} <${email.trim()}>`;
  return `mailto:${DESTINO}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
}

type Campo = HTMLInputElement | HTMLTextAreaElement;

// A mensagem de erro aparece pelo peer-aria-invalid: no HTML
export function iniciarContato(): void {
  const form = buscarElemento('#form-contato', HTMLFormElement);
  const nome = buscarElemento('#nome', HTMLInputElement, form);
  const email = buscarElemento('#email', HTMLInputElement, form);
  const mensagem = buscarElemento('#mensagem', HTMLTextAreaElement, form);
  const campos: Campo[] = [nome, email, mensagem];

  const marcar = (campo: Campo): void => {
    campo.setAttribute('aria-invalid', String(!campo.validity.valid));
  };

  for (const campo of campos) {
    campo.addEventListener('input', () => {
      if (campo.hasAttribute('aria-invalid')) marcar(campo);
    });
  }

  form.addEventListener('submit', (evento) => {
    evento.preventDefault();
    campos.forEach(marcar);
    const invalido = campos.find((campo) => !campo.validity.valid);
    if (invalido) {
      invalido.focus();
      return;
    }
    window.location.href = montarMailto({
      nome: nome.value,
      email: email.value,
      mensagem: mensagem.value,
    });
  });
}
