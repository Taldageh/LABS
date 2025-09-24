/**
 * ts/ex3_servidor.ts
 * Conceitos: arrays numéricos, objetos, funções, enum, narrowing, média móvel simples
 */

 // ------------------------------------------------------
 // 1) Leituras simples + média
 // ------------------------------------------------------
const leiturasC: number[] = [22.5, 23.1, 24.0, 25.2, 26.5]; // array de leituras em Celsius
const mediaTemp = Number(                                  // média das leituras
  (leiturasC.reduce((a, b) => a + b, 0) / leiturasC.length).toFixed(2)
);
console.log('1) Média (°C):', mediaTemp);

 // ------------------------------------------------------
 // 2) Objeto de leitura + conversão C↔F
 // ------------------------------------------------------
type Leitura = { timestamp: string; tempC: number };        // tipo leitura com horário e temp em °C

function cToF(c: number): number {                         // converte °C para °F
  return Number((c * 9/5 + 32).toFixed(2));
}

const l1: Leitura = {                                      // exemplo de leitura
  timestamp: new Date().toISOString(),                     // pega data/hora atual em ISO
  tempC: 25.3
};
console.log('2) Leitura:', l1, '=> °F:', cToF(l1.tempC));

 // ------------------------------------------------------
 // 3) Enum de alerta + função de status
 // ------------------------------------------------------
enum Alerta { Ok = 'OK', Atenção = 'ATENCAO', Crítico = 'CRITICO' }
// enum com possíveis níveis de alerta

function classificar(tC: number): Alerta {                 // classifica temperatura em alerta
  if (tC >= 28) return Alerta.Crítico;                     // >=28 → crítico
  if (tC >= 25) return Alerta.Atenção;                     // >=25 → atenção
  return Alerta.Ok;                                        // menor que 25 → ok
}
console.log('3) Status:', leiturasC.map(t => ({ t, status: classificar(t) })));

 // ------------------------------------------------------
 // 4) Moving Average (média móvel simples) com janela N
 // ------------------------------------------------------
function mediaMovel(valores: number[], janela: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < valores.length; i++) {
    const ini = Math.max(0, i - janela + 1);               // índice inicial da janela
    const slice = valores.slice(ini, i + 1);               // fatia do array para calcular média
    out.push(
      Number((slice.reduce((a, b) => a + b, 0) / slice.length).toFixed(2))
    );
  }
  return out;
}
console.log('4) Média móvel (janela=3):', mediaMovel(leiturasC, 3));

 // ------------------------------------------------------
 // 5) União de unidade + narrowing
 // ------------------------------------------------------
type Unidade = 'C' | 'F';                                  // unidade pode ser Celsius ou Fahrenheit

function formatTemp(valor: number, unidade: Unidade): string {
  if (unidade === 'C') return `${valor.toFixed(1)} °C`;    // formata em °C
  return `${valor.toFixed(1)} °F`;                         // formata em °F
}
console.log('5) Format:', formatTemp(25.35, 'C'), formatTemp(cToF(25.35), 'F'));

export {};  // export vazio para evitar conflito de variáveis globais
// (mesmo que não tenha nada para exportar)