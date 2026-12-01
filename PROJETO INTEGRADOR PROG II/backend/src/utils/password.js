import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'crypto';
import { promisify } from 'util';
const scrypt = promisify(scryptCallback);

export async function gerarHashSenha(senha) {
  const salt = randomBytes(16).toString('hex');
  const hash = await scrypt(String(senha), salt, 64);
  return `scrypt$${salt}$${Buffer.from(hash).toString('hex')}`;
}

export async function verificarSenha(senha, armazenada) {
  if (typeof armazenada !== 'string') return false;
  if (!armazenada.startsWith('scrypt$')) return String(senha) === armazenada;
  const [, salt, hashHex] = armazenada.split('$');
  if (!salt || !hashHex) return false;
  const calculado = Buffer.from(await scrypt(String(senha), salt, 64));
  const esperado = Buffer.from(hashHex, 'hex');
  return calculado.length === esperado.length && timingSafeEqual(calculado, esperado);
}
