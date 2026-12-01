import crypto from 'crypto';

const segredo = () => process.env.SESSION_SECRET;

export function criarToken(id, tipo) {
  if (!segredo()) throw new Error('SESSION_SECRET não configurado.');
  const payload = Buffer.from(JSON.stringify({ id, tipo, exp: Date.now() + 8 * 60 * 60 * 1000 })).toString('base64url');
  const assinatura = crypto.createHmac('sha256', segredo()).update(payload).digest('base64url');
  return `${payload}.${assinatura}`;
}

export function exigirPerfil(...perfis) {
  return (req, res, next) => {
    const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!token || !segredo()) return res.status(401).json({ mensagem: 'Faça login para continuar.' });
    const [payload, assinatura] = token.split('.');
    if (!payload || !assinatura) return res.status(401).json({ mensagem: 'Sessão inválida.' });
    const esperada = crypto.createHmac('sha256', segredo()).update(payload).digest();
    const recebida = Buffer.from(assinatura, 'base64url');
    if (recebida.length !== esperada.length || !crypto.timingSafeEqual(recebida, esperada)) return res.status(401).json({ mensagem: 'Sessão inválida.' });
    try {
      const dados = JSON.parse(Buffer.from(payload, 'base64url').toString());
      if (!Number.isInteger(dados.id) || dados.exp < Date.now()) return res.status(401).json({ mensagem: 'Sessão expirada.' });
      if (perfis.length && !perfis.includes(dados.tipo)) return res.status(403).json({ mensagem: 'Você não tem permissão para esta operação.' });
      req.usuarioId = dados.id;
      req.usuarioTipo = dados.tipo;
      if (dados.tipo === 'professor') req.professorId = dados.id;
      if (dados.tipo === 'aluno') req.alunoId = dados.id;
      next();
    } catch { return res.status(401).json({ mensagem: 'Sessão inválida.' }); }
  };
}

export const exigirProfessor = exigirPerfil('professor');
export const exigirAluno = exigirPerfil('aluno');
