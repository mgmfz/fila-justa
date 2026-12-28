# Fila Justa

Senha de atendimento para negocio pequeno (barbearia, clinica, balcao) que respeita o preferencial sem travar a fila comum.

**Problema:** chamar todo preferencial na frente revolta quem espera; ignorar o preferencial e ilegal e injusto. A regra aqui e 2 comuns, 1 preferencial, repetindo.

## Uso

```js
import { Fila } from './src/fila.js';

const fila = new Fila({ tempoMedioMin: 12 });
fila.entrar('Ana');                          // A001
fila.entrar('Seu Jose', { preferencial: true }); // P001
fila.posicao('P001');                        // posicao real na ordem de chamada
fila.esperaEstimadaMin('P001');              // minutos estimados
fila.chamarProximo();                        // proxima senha
fila.faltou('A001');                         // volta uma vez para o fim da categoria
```

## Testes

```bash
npm test
```

10 testes cobrindo a regra 2x1, posicao/espera, falta, cancelamento, painel, tempo medio que aprende e exportar/importar.

## Limitacoes honestas

- E a logica da fila, nao um sistema completo: sem tela, sem impressao de senha, sem banco de dados.
- O tempo estimado comeca de um chute inicial e melhora conforme os atendimentos reais sao registrados.
- Estado fica em memoria; exportar/importar JSON evita perder a fila ao reiniciar, mas quem salva o arquivo e o sistema que usar a biblioteca.

Projeto de portfolio feito com apoio de IA, com testes automatizados.
