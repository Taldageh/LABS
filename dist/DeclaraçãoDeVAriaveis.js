"use strict";
/**
 * Exemplos de declaração de variáveis em TypeScript
 * Do simples ao avançado — tudo em um único arquivo.
 * Exemplos utilizados pelo professor Eduardo Popovici
 */
Object.defineProperty(exports, "__esModule", { value: true });
// ------------------------------------------------------
// 1) Inferência de tipo (o TS deduz o tipo automaticamente)
// ------------------------------------------------------
let idade = 18; // number (deduzido)
const nome = 'Eduardo'; // string
let ativo = true; // boolean
console.log('1) Inferência:', { idade, nome, ativo });
// ------------------------------------------------------
// 2) Tipos explícitos (declaração com anotação)
// ------------------------------------------------------
let taxa = 12.5;
const mensagem = 'Olá, mundo';
let habilitado = false;
console.log('2) Explícitos:', { taxa, mensagem, habilitado });
// ------------------------------------------------------
// 3) Arrays tipados
// ------------------------------------------------------
const placas = ['ABC1D23', 'XYZ9K88']; // forma simples
const notas = [8, 9, 10]; // forma genérica equivalente
console.log('3) Arrays:', { placas, notas });
// ------------------------------------------------------
// 4) Tupla (comprimento e tipos fixos)
// ------------------------------------------------------
const coordenada = [23.5, -46.6];
console.log('4) Tupla:', coordenada);
const carro = { placa: 'ABC1D23', modelo: 'Onix', ano: 2020 };
console.log('5) Objeto + type:', carro);
// ------------------------------------------------------
// 6) União de tipos (um OU outro)
// ------------------------------------------------------
let id = 42;
id = '42'; // válido (pode ser número ou string)
console.log('6) União:', id);
const statusTicket = 'ABERTO';
const PI = 3.14159; // literal number (readonly)
const config = { tema: 'dark', versao: 1 }; // propriedades readonly
console.log('7) Literais/readonly:', { statusTicket, PI, config });
// ------------------------------------------------------
// 8) Enum (conjunto nomeado)
// ------------------------------------------------------
var TipoVeiculo;
(function (TipoVeiculo) {
    TipoVeiculo["Carro"] = "carro";
    TipoVeiculo["Moto"] = "moto";
    TipoVeiculo["Caminhao"] = "caminhao";
})(TipoVeiculo || (TipoVeiculo = {}));
const tipo = TipoVeiculo.Carro;
console.log('8) Enum:', tipo);
// ------------------------------------------------------
// 9) Genéricos em coleções (Map/Set com tipos)
// ------------------------------------------------------
const tabelaPrecos = new Map();
tabelaPrecos.set('carro', 12.5).set('moto', 8.0).set('caminhao', 20);
console.log('9) Map genérico:', Array.from(tabelaPrecos.entries()));
// ------------------------------------------------------
// 10) 'as const' + typeof + indexed access
// ------------------------------------------------------
const cores = ['vermelho', 'azul']; // array imutável
const minhaCor = 'azul';
console.log('10) as const:', { cores: [...cores], minhaCor });
const u = { id: 'u1', nome: 'Ana' };
// u.id = 'u2'; // <- ERRO se descomentar (readonly)
console.log('11) Interface:', u);
// ------------------------------------------------------
// 12) Funções tipadas
// ------------------------------------------------------
function soma(a, b) { return a + b; }
const somar = (x, y) => x + y;
console.log('12) Funções:', soma(2, 3), somar(5, 7));
// ------------------------------------------------------
// 13) Função genérica
// ------------------------------------------------------
function identidade(valor) { return valor; }
console.log('13) Genérica:', identidade('ok'), identidade(99));
// ------------------------------------------------------
// 14) Type narrowing (refinamento por checagem de tipo)
// ------------------------------------------------------
function formatarId(val) {
    if (typeof val === 'number')
        return val.toString().padStart(3, '0'); // trata número
    return val.toUpperCase(); // trata string
}
console.log('14) Narrowing:', formatarId(7), formatarId('abc'));
//# sourceMappingURL=Declara%C3%A7%C3%A3oDeVAriaveis.js.map