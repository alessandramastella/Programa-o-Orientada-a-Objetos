// Classe Transacao //
class Transacao {
  #tipo;
  #valor;
  #data;
  #descricao;

  constructor(tipo, valor, descricao = "") {
    const tiposValidos = ["deposito", "saque", "transferencia", "rendimento"];

    // verificar se o tipo de transacao existe entre os tipos permitidos
    if (!tiposValidos.includes(tipo)) {
      throw new Error("Tipo de transação inválido");
    }

    // transacao deve ser positiva
    if (valor <= 0) {
      throw new Error("Valor da transação deve ser positivo");
    }

    this.#tipo = tipo;
    this.#valor = valor;
    this.#data = new Date();
    this.#descricao = descricao;
  }

  // permite somente a leitura das informacoes
  get tipo() { return this.#tipo; }
  get valor() { return this.#valor; }
  get data() { return this.#data; }
  get descricao() { return this.#descricao; }

  exibir() {
    // saque e transferência são negativos, os outros positivos
    const sinal = (this.#tipo === "saque" || this.#tipo === "transferencia") ? "-" : "+";
    // montar o retorno da mensagem com as informacoes da transacao
    return `${this.#data.toLocaleString()} | ${this.#tipo} | ${sinal} R$ ${this.#valor.toFixed(2)} | ${this.#descricao}`;
  }
}

// Classe Conta //
class Conta {
  #numero;
  #titular;
  #cpf;
  #saldo;
  #transacoes;

  constructor(numero, titular, cpf, depositoInicial = 0) {
    const ERRO = "Dados incorretos, corrija as informações";

    // nao aceitar nada que não seja numerico
    if (!numero || typeof numero !== "number") {
      throw new Error(ERRO);
    }

    // nao aceitar nome em branco e remover espaços
    if (!titular || titular.trim() === "") {
      throw new Error(ERRO);
    }

    // remover caracteres e manter apenas os numeros
    const limpaCPF = cpf.replace(/\D/g, "");
    if (limpaCPF.length !== 11) {
      throw new Error(ERRO);
    }

    this.#numero = numero;
    this.#titular = titular.trim();
    this.#cpf = limpaCPF;
    this.#saldo = 0;
    this.#transacoes = [];

    // inicia com saldo zero, mas permite depósito inicial
    if (depositoInicial > 0) {
      this.depositar(depositoInicial, "Depósito inicial");
    }
  }

  // getters para acesso seguro
  get numero() { return this.#numero; }
  get titular() { return this.#titular; }
  get cpf() { return this.#cpf; }
  get saldo() { return this.#saldo; }
  get transacoes() { return [...this.#transacoes]; } // retorna cópia para proteger o array

  depositar(valor, descricao = "") {
    if (valor <= 0) throw new Error("Valor do depósito deve ser positivo");
    this.#saldo += valor;
    this.#transacoes.push(new Transacao("deposito", valor, descricao));
  }

  sacar(valor, descricao = "") {
    if (valor <= 0) throw new Error("Valor do saque deve ser positivo");
    if (valor > this.#saldo) throw new Error("Saldo insuficiente");
    this.#saldo -= valor;
    this.#transacoes.push(new Transacao("saque", valor, descricao));
  }

  exibirExtrato() {
    let extrato = `Extrato da conta ${this.#numero} - Titular: ${this.#titular}\n`;
    this.#transacoes.forEach(t => extrato += t.exibir() + "\n");
    extrato += `Saldo atual: R$ ${this.#saldo.toFixed(2)}\n`;
    return extrato;
  }

    _registrarSaque(valor, descricao) {
    this.#saldo -= valor;
    this.#transacoes.push(new Transacao("saque", valor, descricao));
    }
}

// Classe CCorrente //
class CCorrente extends Conta {
  #crot;

  constructor(numero, titular, cpf, depositoInicial = 0, crot = 500) {
    super(numero, titular, cpf, depositoInicial);
    this.#crot = crot;
  }

  get limiteChequeEspecial() {
    return this.#crot;
  }

  sacar(valor, descricao = "") {
    if (valor <= 0) throw new Error("Valor do saque deve ser positivo");

    const saldoDisponivel = this.saldo + this.#crot;
    if (valor > saldoDisponivel) {
      throw new Error("Limite do cheque especial excedido");
    }

    this._registrarSaque(valor, descricao);
  }
}





// Classe CPoupanca //
class CPoupanca extends Conta {
  rendimento(taxa = 0.05) {
    if (taxa <= 0) throw new Error("Taxa inválida");
    const rendimento = this.saldo * taxa;
    this.depositar(rendimento, "Rendimento da poupança");
  }
}

// Classe Banco //
class Banco {
  #contas;

  constructor(nome) {
    this.nome = nome;
    this.#contas = [];
  }

  abrirConta(conta) {
    this.#contas.push(conta);
    console.log(`Conta ${conta.numero} aberta para ${conta.titular}.`);
  }

  listarContas(numero = null) {
    if (numero) {
      const conta = this.#contas.find(c => c.numero === numero);
      if (!conta) {
        console.log(`❌ Conta número ${numero} não encontrada.`);
        return;
      }
      console.log(`Conta ${conta.numero} - Titular: ${conta.titular}`);
    } else {
      console.log(`Banco ${this.nome} - Contas registradas:`);
      this.#contas.forEach(c => console.log(`Conta ${c.numero} - Titular: ${c.titular}`));
    }
  }

  buscarContaPorNumero(numero) {
    return this.#contas.find(c => c.numero === numero);
  }

  buscarContaPorCPF(cpf) {
    return this.#contas.find(c => c.cpf === cpf.replace(/\D/g, ""));
  }

  encerrarConta(numero) {
    const conta = this.buscarContaPorNumero(numero);
    if (!conta) throw new Error("Conta não encontrada");
    if (conta.saldo !== 0) throw new Error("Conta só pode ser encerrada com saldo zerado");
    this.#contas = this.#contas.filter(c => c.numero !== numero);
    console.log(`Conta ${numero} encerrada com sucesso.`);
  }

  transferir(origemNumero, destinoNumero, valor, descricao = "Transferência") {
    const origem = this.buscarContaPorNumero(origemNumero);
    const destino = this.buscarContaPorNumero(destinoNumero);
    if (!origem || !destino) throw new Error("Conta não encontrada");
    origem.sacar(valor, descricao);
    destino.depositar(valor, descricao);
    console.log(`Transferência de R$ ${valor.toFixed(2)} realizada de ${origem.titular} para ${destino.titular}.`);
  }

  dashboard() {
    const totalContas = this.#contas.length;
    const saldoTotal = this.#contas.reduce((acc, c) => acc + c.saldo, 0);
    console.log(`Dashboard do Banco ${this.nome}`);
    console.log(`Total de contas: ${totalContas}`);
    console.log(`Saldo consolidado: R$ ${saldoTotal.toFixed(2)}`);
  }
}

//==== TESTES ==== //

                                             // === Abertura de contas e listagem ===

/* const banco = new Banco("Banco Box Economics");
const cc = new CCorrente(2001, "Carlos Souza", "98765432100", 1000);
const cp = new CPoupanca(3001, "Maria Oliveira", "12312312399", 300);
const cc2 = new CCorrente(2001, "Alessandra Abreu", "01156709700", 1000);

banco.abrirConta(cc);
banco.abrirConta(cp);
banco.abrirConta(cc2);
banco.listarContas(); */

                                                     // === Teste Depósito === //

// Criar banco e conta corrente
/* const banco = new Banco("Banco Box Economics");
const cc = new CCorrente(2001, "Carlos Souza", "98765432100", 1000);

// Abrir a conta
banco.abrirConta(cc);

// Fazer um depósito
cc.depositar(200, "Depósito extra");
cc.depositar(150, "Depósito salário");

// Mostrar extrato
console.log(cc.exibirExtrato());
 */
                                                      // === Teste Saque conta corrente com limie === //

/* const banco = new Banco("Banco Box Economics");
const cc = new CCorrente(2001, "Carlos Souza", "98765432100", 1000);

banco.abrirConta(cc);

console.log("Limite do cheque especial:", cc.limiteChequeEspecial);

cc.sacar(600, "Saque usando cheque especial");
 
console.log(cc.exibirExtrato()); */

                                                     // === Teste Saque conta poupança com rendimento === //

/* const banco = new Banco("Banco Box Economics");
const cp = new CPoupanca(3001, "Maria Oliveira", "12312312399", 1000);

banco.abrirConta(cp);

cp.rendimento(0.05);

cp.sacar(200, "Saque da poupança");

console.log(cp.exibirExtrato()); */


                                                   // == Teste transferencia entre contas === //

/* const banco = new Banco("Banco Box Economics");
const cc = new CCorrente(2001, "Carlos Souza", "98765432100", 100);
const cp = new CPoupanca(3001, "Maria Oliveira", "12312312399", 500);

banco.abrirConta(cc);
banco.abrirConta(cp);

// Transferir R$ 300 da conta corrente para a poupança
banco.transferir(2001, 3001, 300, "Transferência para poupança");

// Mostrar extratos
console.log(cc.exibirExtrato());
console.log(cp.exibirExtrato()); */

                                                  // === Teste Encerramento de Conta === //


/* const banco = new Banco("Banco Box Economics");
const cc = new CCorrente(2001, "Carlos Souza", "98765432100", 700);

banco.abrirConta(cc);

// Mostrar extrato antes do encerramento
console.log(cc.exibirExtrato());

// Encerrar conta (saldo precisa estar zerado)
cc.sacar(500, "Saque total para encerramento");
banco.encerrarConta(2001); */

                                                       // === Teste Dashboard === //

/* const banco = new Banco("Banco Box Economics");
const cc = new CCorrente(2001, "Carlos Souza", "98765432100", 1000);
const cp = new CPoupanca(3001, "Maria Oliveira", "12312312399", 500);

banco.abrirConta(cc);
banco.abrirConta(cp);

banco.dashboard(); */
