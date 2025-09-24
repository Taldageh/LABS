"use strict";
/**
 * SISTEMA DE TICKET DE ESTACIONAMENTO (SIMPLIFICADO E COMENTADO)
 * Entrada  -> Placa, Modelo, Cor, Hora de Entrada (ISO), Valor da Hora
 * Armaz.   -> CSV (entradas, ativos, saídas) + TXT de resumo (didático)
 * Saída    -> Hora de Saída, Horas (ceil), Preço (horas x valorHora)
 * Consulta -> Por Placa (checa ATIVOS, senão mostra última SAÍDA)
 *
 * Coloque este arquivo em: ts/index.ts
 */
Object.defineProperty(exports, "__esModule", { value: true });
// ------------------------------------------------------
// Imports: módulos nativos do Node.js
// ------------------------------------------------------
// ...existing code...
const path = require('path');
const fs = require('fs').promises;
const readline = require('readline');
const { stdin: input, stdout: output } = require('process');
// ------------------------------------------------------
// Pastas/Arquivos
// ------------------------------------------------------
const ROOT = path.resolve('.');
const DIR = {
    ts: path.join(ROOT, 'ts'),
    js: path.join(ROOT, 'js'),
    csv: path.join(ROOT, 'csv'),
    json: path.join(ROOT, 'json'),
};
const ARQ = {
    entradas: path.join(DIR.csv, 'entradas.csv'), // histórico
    ativos: path.join(DIR.csv, 'ativos.csv'), // dentro do pátio
    saidas: path.join(DIR.csv, 'saidas.csv'), // histórico de saídas
    resumo: path.join(DIR.csv, 'resumo_diario.txt'), // TXT didático
};
const CAB = {
    entradas: 'entradaISO,placa,modelo,cor,valorHora\n',
    ativos: 'entradaISO,placa,modelo,cor,valorHora\n',
    saidas: 'entradaISO,saidaISO,placa,modelo,cor,valorHora,horas,preco\n',
};
// ------------------------------------------------------
// Prepara ambiente (pastas/arquivos)
// ------------------------------------------------------
async function preparaAmbiente() {
    await fs.mkdir(DIR.ts, { recursive: true });
    await fs.mkdir(DIR.js, { recursive: true });
    await fs.mkdir(DIR.csv, { recursive: true });
    await fs.mkdir(DIR.json, { recursive: true });
    await criaSeNaoExiste(ARQ.entradas, CAB.entradas);
    await criaSeNaoExiste(ARQ.ativos, CAB.ativos);
    await criaSeNaoExiste(ARQ.saidas, CAB.saidas);
    await criaSeNaoExiste(ARQ.resumo, 'RESUMO DIÁRIO DO ESTACIONAMENTO\n');
}
async function criaSeNaoExiste(caminho, conteudo) {
    try {
        await fs.access(caminho);
    }
    catch {
        await fs.writeFile(caminho, conteudo, 'utf8');
    }
}
// ------------------------------------------------------
// Util CSV
// ------------------------------------------------------
function csvSafe(s) {
    return (/,|"|\n/.test(s)) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
function ativoToCsv(v) {
    return [v.entradaISO, v.placa, v.modelo, v.cor, String(v.valorHora)]
        .map(csvSafe).join(',') + '\n';
}
function saidaToCsv(s) {
    return [
        s.entradaISO, s.saidaISO, s.placa, s.modelo, s.cor,
        String(s.valorHora), String(s.horas), String(s.preco)
    ].map(csvSafe).join(',') + '\n';
}
function splitCsv(line) {
    const out = [];
    let cur = '';
    let q = false;
    for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (q) {
            if (ch === '"') {
                if (line[i + 1] === '"') {
                    cur += '"';
                    i++;
                }
                else {
                    q = false;
                }
            }
            else {
                cur += ch;
            }
        }
        else {
            if (ch === '"')
                q = true;
            else if (ch === ',') {
                out.push(cur);
                cur = '';
            }
            else
                cur += ch;
        }
    }
    out.push(cur);
    return out;
}
// ------------------------------------------------------
// Repositório CSV
// ------------------------------------------------------
async function lerAtivos() {
    const raw = await fs.readFile(ARQ.ativos, 'utf8');
    const linhas = raw.split(/\r?\n/).filter(Boolean).slice(1);
    return linhas.map((l) => {
        const [entradaISO, placa, modelo, cor, valorHora] = splitCsv(l);
        return { entradaISO, placa, modelo, cor, valorHora: Number(valorHora) };
    });
}
async function escreverAtivos(lista) {
    const corpo = lista.map(ativoToCsv).join('');
    await fs.writeFile(ARQ.ativos, CAB.ativos + corpo, 'utf8');
}
// ------------------------------------------------------
// Casos de uso
// ------------------------------------------------------
async function registrarEntrada(dados) {
    const reg = {
        entradaISO: new Date().toISOString(),
        placa: dados.placa.toUpperCase().trim(),
        modelo: dados.modelo.trim(),
        cor: dados.cor.trim(),
        valorHora: dados.valorHora,
    };
    await fs.appendFile(ARQ.entradas, ativoToCsv(reg), 'utf8');
    await fs.appendFile(ARQ.ativos, ativoToCsv(reg), 'utf8');
    await fs.appendFile(ARQ.resumo, `ENTRADA ${reg.placa} às ${reg.entradaISO}\n`, 'utf8');
    return reg;
}
async function registrarSaida(placa) {
    const placaU = placa.toUpperCase().trim();
    const ativos = await lerAtivos();
    const idx = ativos.findIndex((v) => v.placa === placaU);
    if (idx === -1)
        return null;
    const base = ativos[idx];
    const saidaISO = new Date().toISOString();
    const ms = Date.parse(saidaISO) - Date.parse(base.entradaISO);
    const horas = Math.max(1, Math.ceil(ms / 3_600_000));
    const preco = Number((horas * base.valorHora).toFixed(2));
    const saida = { ...base, saidaISO, horas, preco };
    await escreverAtivos(ativos.filter((_, i) => i !== idx));
    await fs.appendFile(ARQ.saidas, saidaToCsv(saida), 'utf8');
    await fs.appendFile(ARQ.resumo, `SAÍDA   ${saida.placa} às ${saida.saidaISO} | ${saida.horas}h x ${base.valorHora} = ${saida.preco}\n`, 'utf8');
    return saida;
}
async function consultarPlaca(placa) {
    const placaU = placa.toUpperCase().trim();
    const ativos = await lerAtivos();
    const a = ativos.find((v) => v.placa === placaU);
    if (a)
        return { status: 'ATIVO', registro: a };
    const raw = await fs.readFile(ARQ.saidas, 'utf8');
    const linhas = raw.split(/\r?\n/).filter(Boolean).slice(1);
    const saidas = linhas
        .map((l) => {
        const [entradaISO, saidaISO, p, modelo, cor, valorHora, horas, preco] = splitCsv(l);
        return {
            entradaISO, saidaISO, placa: p, modelo, cor,
            valorHora: Number(valorHora), horas: Number(horas), preco: Number(preco)
        };
    })
        .filter((s) => s.placa === placaU)
        .sort((x, y) => x.saidaISO.localeCompare(y.saidaISO));
    const ultima = saidas.pop();
    if (ultima)
        return { status: 'SAIU', registro: ultima };
    return { status: 'NAO_ENCONTRADO' };
}
// ------------------------------------------------------
// UI de Console
// ------------------------------------------------------
const rl = readline.createInterface({ input, output });
function ask(q) {
    return new Promise((resolve) => rl.question(q, resolve));
}
function imprimeAtivo(v) {
    console.log(`  Placa:        ${v.placa}`);
    console.log(`  Modelo:       ${v.modelo}`);
    console.log(`  Cor:          ${v.cor}`);
    console.log(`  Entrada:      ${v.entradaISO}`);
    console.log(`  Valor Hora:   R$ ${v.valorHora.toFixed(2)}`);
}
function imprimeSaida(s) {
    imprimeAtivo(s);
    console.log(`  Saída:        ${s.saidaISO}`);
    console.log(`  Horas:        ${s.horas}`);
    console.log(`  Preço a pagar:R$ ${s.preco.toFixed(2)}`);
}
// ------------------------------------------------------
// Main
// ------------------------------------------------------
async function main() {
    await preparaAmbiente();
    console.log('===============================');
    console.log('  SISTEMA DE TICKET (SIMPLES)  ');
    console.log('===============================');
    let loop = true;
    while (loop) {
        console.log('\nMenu:');
        console.log('1) Entrada');
        console.log('2) Saída');
        console.log('3) Consulta por placa');
        console.log('4) Listar ativos');
        console.log('5) Sair');
        const op = (await ask('Escolha: ')).trim();
        try {
            if (op === '1') {
                const placa = await ask('Placa: ');
                const modelo = await ask('Modelo: ');
                const cor = await ask('Cor: ');
                const vHora = Number((await ask('Valor da hora (ex: 12.5): ')).replace(',', '.'));
                if (!placa || !modelo || !cor || !Number.isFinite(vHora) || vHora <= 0) {
                    console.log('Dados inválidos.');
                }
                else {
                    const reg = await registrarEntrada({ placa, modelo, cor, valorHora: Number(vHora.toFixed(2)) });
                    console.log('\n>> ENTRADA REGISTRADA');
                    imprimeAtivo(reg);
                }
            }
            else if (op === '2') {
                const placa = await ask('Placa para saída: ');
                const s = await registrarSaida(placa);
                if (!s)
                    console.log('Veículo não encontrado nos ATIVOS.');
                else {
                    console.log('\n>> SAÍDA REGISTRADA');
                    imprimeSaida(s);
                }
            }
            else if (op === '3') {
                const placa = await ask('Placa para consulta: ');
                const r = await consultarPlaca(placa);
                if (r.status === 'ATIVO') {
                    console.log('Status: ATIVO');
                    imprimeAtivo(r.registro);
                }
                else if (r.status === 'SAIU') {
                    console.log('Status: SAIU (último)');
                    imprimeSaida(r.registro);
                }
                else {
                    console.log('Veículo não encontrado.');
                }
            }
            else if (op === '4') {
                const ativos = await lerAtivos();
                if (ativos.length === 0)
                    console.log('Nenhum veículo no pátio.');
                else {
                    console.log(`Ativos (${ativos.length}):`);
                    ativos.forEach((v) => imprimeAtivo(v));
                }
            }
            else if (op === '5') {
                loop = false;
            }
            else {
                console.log('Opção inválida.');
            }
        }
        catch (err) {
            const e = err;
            console.error('Erro:', e?.message ?? err);
        }
    }
    rl.close();
    console.log('Encerrado.');
}
main();
//# sourceMappingURL=index.js.map