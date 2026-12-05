import { formatDate, isValidCpf, maskCpf } from '../formatters';

describe('CPF helpers', () => {
  it('formata e valida um CPF', () => {
    expect(maskCpf('52998224725')).toBe('529.982.247-25');
    expect(isValidCpf('529.982.247-25')).toBe(true);
  });

  it('rejeita sequências repetidas e documentos inválidos', () => {
    expect(isValidCpf('111.111.111-11')).toBe(false);
    expect(isValidCpf('123')).toBe(false);
  });
});

describe('formatDate', () => {
  it('mantém o dia de datas sem horário independente do fuso', () => {
    expect(formatDate('2026-11-05')).toMatch(/^05/);
  });
});
