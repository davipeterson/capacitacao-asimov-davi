import { describe, expect, it } from 'vitest';
import { montarMailto } from '../src/ui/contato';

describe('montarMailto', () => {
  const link = montarMailto({
    nome: '  Nicole ',
    email: 'nicole@exemplo.com',
    mensagem: 'Oi, Davi! Vamos falar do AsiApp & do deploy?',
  });
  const url = new URL(link);

  it('manda para o meu e-mail', () => {
    expect(url.protocol).toBe('mailto:');
    expect(url.pathname).toBe('davipeter7@gmail.com');
  });

  it('coloca o nome no assunto, sem espacos sobrando', () => {
    expect(url.searchParams.get('subject')).toBe('Contato pelo portfolio: Nicole');
  });

  it('codifica caracteres especiais e assina com nome e e-mail', () => {
    expect(link).not.toContain('&do');
    expect(url.searchParams.get('body')).toBe(
      'Oi, Davi! Vamos falar do AsiApp & do deploy?\n\nNicole <nicole@exemplo.com>',
    );
  });
});
