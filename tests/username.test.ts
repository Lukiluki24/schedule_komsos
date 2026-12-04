import { describe, expect, it } from 'vitest';
import { defaultPassword, isValidUsername, toUsername, usernameToEmail } from '../src/lib/auth/username';

describe('aturan akun (SPEC: Autentikasi)', () => {
  it('username = nama tampilan tanpa spasi', () => {
    expect(toUsername('Mas Denny')).toBe('MasDenny');
    expect(toUsername('Ka Tiara')).toBe('KaTiara');
    expect(toUsername('Angga Jr')).toBe('AnggaJr');
  });

  it('password awal = username diulang 3 kali', () => {
    expect(defaultPassword('MasDenny')).toBe('MasDennyMasDennyMasDenny');
    expect(defaultPassword('Mas Denny')).toBe('MasDennyMasDennyMasDenny');
  });

  it('login tidak peka huruf besar/kecil dan spasi (kriteria penerimaan)', () => {
    const expected = 'masdenny@komsos.local';
    expect(usernameToEmail('MasDenny')).toBe(expected);
    expect(usernameToEmail('masdenny')).toBe(expected);
    expect(usernameToEmail('Mas Denny')).toBe(expected);
    expect(usernameToEmail('  mas denny ')).toBe(expected);
  });

  it('validasi username', () => {
    expect(isValidUsername('MasDenny')).toBe(true);
    expect(isValidUsername('Elisabeth/Elsa')).toBe(false);
    expect(isValidUsername('A')).toBe(false);
  });
});
