/**
 * ts/ex1_alunos.ts
 * Conceitos: inferência, tipos explícitos, arrays, tuplas, objetos, união, enum, funções, Map
 */

 // ------------------------------------------------------
 // 1) Variáveis simples + inferência
 // ------------------------------------------------------
const nomeAluno = 'Ana';          // string (inferido automaticamente pelo TS)
let nota1 = 8.5;                  // number
let nota2 = 7;                    // number
let aprovado = true;              // boolean
console.log('1) Variáveis:', { nomeAluno, nota1, nota2, aprovado });

 // ------------------------------------------------------
 // 2) Tipos explícitos + função tipada (média)
 // ------------------------------------------------------
function media(a: number, b: number): number {      // função recebe dois números e retorna número
  return Number(((a + b) / 2).toFixed(2));          // calcula a média, arredonda para 2 casas, converte em number
}
const mediaAna = media(nota1, nota2);               // calcula média da Ana
console.log('2) Média de Ana:', mediaAna);

 // ------------------------------------------------------
 // 3) Array tipado + map/filter
 // ------------------------------------------------------
const notas: number[] = [6, 7.5, 8, 9.2, 10];       // array de números
const acimaDe8 = notas.filter(n => n >= 8);         // filtra apenas notas >= 8
const mediasAjustadas = notas.map(n => Math.min(n + 0.5, 10)); // soma 0.5 em cada nota, sem ultrapassar 10
console.log('3) Arrays:', { acimaDe8, mediasAjustadas });

 // ------------------------------------------------------
 // 4) Tupla (nome, média)
 // ------------------------------------------------------
const registro: [string, number] = ['Edu', media(9, 8.5)];  // tupla (primeiro string, depois number)
console.log('4) Tupla (nome, média):', registro);

 // ------------------------------------------------------
 // 5) Type/Interface + lista de alunos
 // ------------------------------------------------------
type Aluno = { id: string; nome: string; notas: number[] }; // type Aluno define id, nome e array de notas
const alunos: Aluno[] = [                                   // array de alunos tipado
  { id: 'a1', nome: 'Ana',  notas: [8, 7.5, 9] },
  { id: 'a2', nome: 'Bia',  notas: [6, 6.5, 7] },
  { id: 'a3', nome: 'Cris', notas: [9.5, 8.5, 10] },
];

function mediaAluno(a: Aluno): number {                     // calcula média de um aluno
  const soma = a.notas.reduce((acc, n) => acc + n, 0);      // soma todas as notas
  return Number((soma / a.notas.length).toFixed(2));        // divide pelo total de notas, arredonda para 2 casas
}
console.log('5) Médias:', alunos.map(a => ({ nome: a.nome, media: mediaAluno(a) })));

 // ------------------------------------------------------
 // 6) União de tipos + narrowing
 // ------------------------------------------------------
type Id = number | string;                                  // Id pode ser number ou string
function formatarId(id: Id): string {                       // retorna string formatada
  return typeof id === 'number'                             // se for number...
    ? id.toString().padStart(3, '0')                        // ...converte para string com zeros à esquerda
    : id.toUpperCase();                                     // se for string, coloca em maiúsculas
}
console.log('6) União:', formatarId(7), formatarId('a3'));

 // ------------------------------------------------------
 // 7) Enum de status + classificação por média
 // ------------------------------------------------------
enum StatusAluno { Aprovado = 'APROVADO', Recuperacao = 'RECUPERAÇÃO', Reprovado = 'REPROVADO' }
// enum define valores fixos possíveis para status do aluno

function statusPorMedia(m: number): StatusAluno {           // recebe média e devolve status
  if (m >= 7) return StatusAluno.Aprovado;                  // aprovado se média >= 7
  if (m >= 5) return StatusAluno.Recuperacao;               // recuperação se média >= 5
  return StatusAluno.Reprovado;                             // senão, reprovado
}
console.log('7) Status:', alunos.map(a => ({ nome: a.nome, status: statusPorMedia(mediaAluno(a)) })));

 // ------------------------------------------------------
 // 8) Map<string, number> (nome → média)
 // ------------------------------------------------------
const mediasPorNome = new Map<string, number>();            // cria Map com chave string e valor number
for (const a of alunos) mediasPorNome.set(a.nome, mediaAluno(a)); // preenche com (nome → média)
console.log('8) Map (nome→média):', Array.from(mediasPorNome.entries())); // transforma Map em array p/ exibir

export {};  // export vazio para evitar conflito de variáveis globais no TS/Node
// (mesmo que não tenha nada para exportar)