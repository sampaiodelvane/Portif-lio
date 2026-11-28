// Define o e-mail e a senha do painel no modo local (sem Supabase).
// Uso: npm run admin:senha  →  pergunta e-mail e senha (a senha não aparece na tela) e grava
// em src/content/admin-access.ts SÓ o hash PBKDF2-SHA256 com sal aleatório. A senha nunca é
// salva nem impressa. Depois: commit e push do arquivo gerado.
import { pbkdf2Sync, randomBytes } from 'node:crypto'
import { writeFileSync } from 'node:fs'
import { createInterface } from 'node:readline'

const TARGET = new URL('../src/content/admin-access.ts', import.meta.url)
const ITERATIONS = 600_000 // recomendação OWASP para PBKDF2-SHA256
const MIN_LENGTH = 12

function ask(question, { hidden = false } = {}) {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true })
    rl.question(question, (answer) => {
      rl.close()
      if (hidden) process.stdout.write('\n')
      resolve(answer)
    })
    // Depois de mostrar a pergunta, não ecoa mais nada do que for digitado.
    if (hidden) rl._writeToOutput = () => {}
  })
}

if (!process.stdin.isTTY) {
  console.error('Rode este comando num terminal (ele precisa perguntar a senha).')
  process.exit(1)
}

console.log('Senha do painel (modo local). Use uma senha que você não usa em outro lugar.\n')

const email = (await ask('E-mail de acesso: ')).trim().toLowerCase()
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error('E-mail inválido. Nada foi alterado.')
  process.exit(1)
}

const password = await ask(`Nova senha (mínimo ${MIN_LENGTH} caracteres, não aparece): `, {
  hidden: true,
})
if (password.length < MIN_LENGTH) {
  console.error(`Senha curta demais (mínimo ${MIN_LENGTH} caracteres). Nada foi alterado.`)
  process.exit(1)
}
const confirmation = await ask('Repita a senha: ', { hidden: true })
if (confirmation !== password) {
  console.error('As senhas não conferem. Nada foi alterado.')
  process.exit(1)
}

const salt = randomBytes(16).toString('base64')
const hash = pbkdf2Sync(password, Buffer.from(salt, 'base64'), ITERATIONS, 32, 'sha256').toString(
  'base64',
)

writeFileSync(
  TARGET,
  `import type { AdminAccess } from '@/types/auth'

// GERADO por \`npm run admin:senha\`. Não edite à mão.
// Só o hash PBKDF2-SHA256 (com sal aleatório) da senha do painel, nunca a senha.
export const ADMIN_ACCESS: AdminAccess | null = {
  email: '${email}',
  salt: '${salt}',
  iterations: ${ITERATIONS},
  hash: '${hash}',
}
`,
)

console.log('\nPronto: senha definida em src/content/admin-access.ts (só o hash).')
console.log('Para valer no site publicado: faça commit e push desse arquivo.')
