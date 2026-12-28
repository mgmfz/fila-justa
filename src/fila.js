// Fila Justa: senhas de atendimento com preferencial sem travar a fila comum.
// Regra: a cada 2 atendimentos comuns, chama 1 preferencial (se houver).
export class Fila {
  constructor({ tempoMedioMin = 10 } = {}) {
    if (!(tempoMedioMin > 0)) throw new Error('tempoMedioMin deve ser positivo');
    this.tempoMedioMin = tempoMedioMin;
    this.espera = [];
    this.contador = { comum: 0, preferencial: 0 };
    this.desdeUltimoPreferencial = 0;
    this.atendidos = [];
    this.historicoMin = [];
  }
  entrar(nome, { preferencial = false } = {}) {
    if (!nome?.trim()) throw new Error('nome obrigatorio');
    const tipo = preferencial ? 'preferencial' : 'comum';
    this.contador[tipo]++;
    const senha = (preferencial ? 'P' : 'A') + String(this.contador[tipo]).padStart(3, '0');
    const ticket = { senha, nome: nome.trim(), preferencial, entrouEm: Date.now(), faltas: 0 };
    this.espera.push(ticket);
    return ticket;
  }
  posicao(senha) {
    const i = this.#ordem().findIndex(t => t.senha === senha);
    return i === -1 ? null : i + 1;
  }
  esperaEstimadaMin(senha) {
    const p = this.posicao(senha);
    return p === null ? null : (p - 1) * this.tempoMedioAtual();
  }
  // Tempo medio aprende com os atendimentos reais, comecando do chute inicial.
  tempoMedioAtual() {
    if (!this.historicoMin.length) return this.tempoMedioMin;
    const soma = this.historicoMin.reduce((s, m) => s + m, 0);
    return Math.round((soma / this.historicoMin.length) * 10) / 10;
  }
  finalizarAtendimento(duracaoMin) {
    if (!(duracaoMin > 0)) throw new Error('duracao deve ser positiva');
    this.historicoMin.push(duracaoMin);
    return this.tempoMedioAtual();
  }
  // Proximas senhas na ordem real, para painel/TV do balcao.
  painel(n = 5) {
    return this.#ordem().slice(0, n).map(t => ({ senha: t.senha, nome: t.nome, preferencial: t.preferencial }));
  }
  chamarProximo() {
    if (!this.espera.length) return null;
    const pref = this.espera.find(t => t.preferencial);
    const comum = this.espera.find(t => !t.preferencial);
    let escolhido;
    if (pref && (!comum || this.desdeUltimoPreferencial >= 2)) {
      escolhido = pref; this.desdeUltimoPreferencial = 0;
    } else {
      escolhido = comum ?? pref; this.desdeUltimoPreferencial++;
    }
    this.espera = this.espera.filter(t => t !== escolhido);
    this.atendidos.push(escolhido);
    return escolhido;
  }
  faltou(senha) {
    const t = this.atendidos.find(x => x.senha === senha);
    if (!t || t.faltas >= 1) return false;
    t.faltas++;
    this.atendidos = this.atendidos.filter(x => x !== t);
    this.espera.push(t);
    return true;
  }
  cancelar(senha) {
    const antes = this.espera.length;
    this.espera = this.espera.filter(t => t.senha !== senha);
    return this.espera.length < antes;
  }
  // Exporta/importa o estado em JSON para nao perder a fila ao reiniciar.
  exportar() {
    return JSON.stringify({
      tempoMedioMin: this.tempoMedioMin, espera: this.espera, contador: this.contador,
      desdeUltimoPreferencial: this.desdeUltimoPreferencial, historicoMin: this.historicoMin,
    });
  }
  static importar(json) {
    const d = JSON.parse(json);
    const f = new Fila({ tempoMedioMin: d.tempoMedioMin });
    f.espera = d.espera; f.contador = d.contador;
    f.desdeUltimoPreferencial = d.desdeUltimoPreferencial; f.historicoMin = d.historicoMin ?? [];
    return f;
  }
  #ordem() {
    const copia = [...this.espera];
    let desde = this.desdeUltimoPreferencial;
    const ordem = [];
    while (copia.length) {
      const pref = copia.find(t => t.preferencial);
      const comum = copia.find(t => !t.preferencial);
      let esc;
      if (pref && (!comum || desde >= 2)) { esc = pref; desde = 0; }
      else { esc = comum ?? pref; desde++; }
      ordem.push(esc);
      copia.splice(copia.indexOf(esc), 1);
    }
    return ordem;
  }
}
