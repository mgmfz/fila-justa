import { test } from 'node:test';
import assert from 'node:assert';
import { Fila } from '../src/fila.js';

test('senha comum e preferencial com prefixos diferentes', () => {
  const f = new Fila();
  assert.equal(f.entrar('Ana').senha, 'A001');
  assert.equal(f.entrar('Seu Jose', { preferencial: true }).senha, 'P001');
});
test('preferencial nao trava a fila: 2 comuns, 1 preferencial', () => {
  const f = new Fila();
  f.entrar('A'); f.entrar('B'); f.entrar('C');
  f.entrar('Idosa', { preferencial: true });
  const ordem = [f.chamarProximo().nome, f.chamarProximo().nome, f.chamarProximo().nome, f.chamarProximo().nome];
  assert.deepEqual(ordem, ['A', 'B', 'Idosa', 'C']);
});
test('so preferencial na fila chama preferencial', () => {
  const f = new Fila();
  f.entrar('Idoso', { preferencial: true });
  assert.equal(f.chamarProximo().nome, 'Idoso');
});
test('posicao e espera estimada seguem a ordem real de chamada', () => {
  const f = new Fila({ tempoMedioMin: 15 });
  f.entrar('A'); f.entrar('B');
  const p = f.entrar('Idosa', { preferencial: true });
  assert.equal(f.posicao(p.senha), 3);
  assert.equal(f.esperaEstimadaMin(p.senha), 30);
});
test('quem faltou volta uma vez para o fim da categoria', () => {
  const f = new Fila();
  const a = f.entrar('A'); f.entrar('B');
  f.chamarProximo();
  assert.equal(f.faltou(a.senha), true);
  assert.equal(f.posicao(a.senha), 2);
  f.chamarProximo(); f.chamarProximo();
  assert.equal(f.faltou(a.senha), false);
});
test('cancelar remove da fila e fila vazia retorna null', () => {
  const f = new Fila();
  const a = f.entrar('A');
  assert.equal(f.cancelar(a.senha), true);
  assert.equal(f.chamarProximo(), null);
});

test('tempo medio aprende com atendimentos reais', () => {
  const f = new Fila({ tempoMedioMin: 10 });
  f.finalizarAtendimento(20); f.finalizarAtendimento(10);
  assert.equal(f.tempoMedioAtual(), 15);
  f.entrar('A'); const b = f.entrar('B');
  assert.equal(f.esperaEstimadaMin(b.senha), 15);
});
test('painel mostra proximas na ordem real de chamada', () => {
  const f = new Fila();
  f.entrar('A'); f.entrar('B'); f.entrar('C');
  f.entrar('Idosa', { preferencial: true });
  assert.deepEqual(f.painel(4).map(t => t.nome), ['A', 'B', 'Idosa', 'C']);
});
test('exportar e importar preserva fila e contador de senhas', () => {
  const f = new Fila();
  f.entrar('A'); f.entrar('Idosa', { preferencial: true });
  const g = Fila.importar(f.exportar());
  assert.equal(g.entrar('B').senha, 'A002');
  assert.equal(g.posicao('P001'), 3);
});
test('validacao rejeita tempo medio e nome invalidos', () => {
  assert.throws(() => new Fila({ tempoMedioMin: 0 }));
  assert.throws(() => new Fila().entrar('  '));
});
