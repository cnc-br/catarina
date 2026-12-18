describe("Mover pessoa de comunidade", () => {
  // O Radix Select/Dialog dispara um aviso benigno de ResizeObserver que o
  // Cypress trata como erro da aplicação; não é um defeito do fluxo testado.
  Cypress.on("uncaught:exception", (err) => {
    if (err.message.includes("ResizeObserver loop")) {
      return false;
    }
  });

  const paroquiaSaoBenedito = {
    id: 1,
    descricao: "Paróquia São Benedito",
    endereco: { cidade: { nome: "São Paulo", estado: { sigla: "SP" } } },
  };
  const paroquiaDestino = {
    id: 2,
    descricao: "Paróquia Destino",
    endereco: { cidade: { nome: "Campinas", estado: { sigla: "SP" } } },
  };

  const comunidadeAtual = {
    id: 9,
    numeroDaComunidade: 4,
    quantidadeMembros: 30,
    observacao: null,
    etapaAtual: { id: 2, descricao: "1º Escrutínio", parteEtapa: "CATECUMENATO" },
    comunidadeEtapas: [],
    paroquia: {
      id: 1,
      descricao: "Paróquia São Benedito",
      endereco: { cidade: { nome: "São Paulo", estado: { sigla: "SP" } } },
      setor: { id: 1, descricao: "Setor Centro" },
      diocese: { id: 1, descricao: "Diocese de São Paulo" },
    },
    carismas: [],
  };

  const comunidadeDestino = {
    id: 20,
    numeroDaComunidade: 7,
    quantidadeMembros: 12,
    observacao: null,
    etapaAtual: { id: 3, descricao: "2º Escrutínio", parteEtapa: "CATECUMENATO" },
    comunidadeEtapas: [],
    paroquia: {
      id: 2,
      descricao: "Paróquia Destino",
      endereco: { cidade: { nome: "Campinas", estado: { sigla: "SP" } } },
      setor: { id: 2, descricao: "Setor Norte" },
      diocese: { id: 2, descricao: "Diocese de Campinas" },
    },
    carismas: [],
  };

  const pessoaComComunidade = {
    id: 1,
    externalId: "uuid-pessoa",
    nome: "Maria Souza",
    conhecidoPor: "Maria",
    cpf: "12345678900",
    sexo: "FEMININO",
    nacionalidade: "BRASILEIRA",
    estadoCivil: "CASADO",
    escolaridade: "SUPERIOR",
    ativo: true,
    situacaoReligiosa: { id: 1, descricao: "Irmã" },
    conjuge: { id: 2, nome: "João Souza", externalId: "uuid-conjuge" },
    enderecos: [],
    contatos: [],
    carismas: [],
    comunidade: comunidadeAtual,
  };

  const pessoaSemComunidade = {
    ...pessoaComComunidade,
    id: 3,
    nome: "Pedro Lima",
    estadoCivil: "SOLTEIRO",
    conjuge: undefined,
    comunidade: null,
  };

  beforeEach(() => {
    cy.login();
  });

  const interceptarComuns = () => {
    cy.intercept("GET", "/api/ambrosio/configuracoes/situacaoReligiosa", {
      statusCode: 200,
      body: { data: [{ id: 1, descricao: "Irmã", sexoUnico: false }] },
    }).as("situacoes");

    cy.intercept("GET", "/api/ambrosio/paroquia", {
      statusCode: 200,
      body: { data: [paroquiaSaoBenedito, paroquiaDestino] },
    }).as("paroquias");
  };

  const selecionarDestino = () => {
    cy.get("#numero-comunidade-destino").type("7");
    cy.get("button#paroquia-destino").click();
    cy.contains('[role="option"]', "Paróquia Destino").click();
    cy.contains("button", "Pesquisar").click();
    cy.wait("@buscaComunidade");
  };

  it("exibe a ação apenas quando a pessoa tem comunidade", () => {
    interceptarComuns();
    cy.intercept("GET", "/api/ambrosio/pessoa/1", {
      statusCode: 200,
      body: pessoaComComunidade,
    }).as("pessoa");

    cy.visit("/dashboard/pessoas/1");
    cy.wait("@pessoa");

    cy.contains("button", "Mover para outra comunidade").should("be.visible");
  });

  it("não exibe a ação quando a pessoa não tem comunidade", () => {
    interceptarComuns();
    cy.intercept("GET", "/api/ambrosio/pessoa/3", {
      statusCode: 200,
      body: pessoaSemComunidade,
    }).as("pessoa");

    cy.visit("/dashboard/pessoas/3");
    cy.wait("@pessoa");

    cy.contains("button", "Mover para outra comunidade").should("not.exist");
    cy.contains("button", "Informar comunidade").should("be.visible");
  });

  it("mostra o aviso de cônjuge quando a pessoa tem cônjuge", () => {
    interceptarComuns();
    cy.intercept("GET", "/api/ambrosio/pessoa/1", {
      statusCode: 200,
      body: pessoaComComunidade,
    }).as("pessoa");

    cy.visit("/dashboard/pessoas/1");
    cy.wait("@pessoa");

    cy.contains("button", "Mover para outra comunidade").click();

    cy.contains("O cônjuge será movido junto automaticamente.").should(
      "be.visible",
    );
  });

  it("busca o destino, envia o PATCH com o motivo padrão e recarrega a pessoa", () => {
    let pessoaAtual = pessoaComComunidade;

    interceptarComuns();
    cy.intercept("GET", "/api/ambrosio/pessoa/1", (req) => {
      req.reply({ statusCode: 200, body: pessoaAtual });
    }).as("pessoa");

    cy.intercept(
      "GET",
      "/api/ambrosio/comunidade?paroquiaId=2&numeroDaComunidade=7",
      { statusCode: 200, body: { data: [comunidadeDestino] } },
    ).as("buscaComunidade");

    cy.intercept("PATCH", "/api/ambrosio/comunidade/20/pessoa/1", (req) => {
      expect(req.body.motivo).to.equal("TRANSFERENCIA");
      // O backend devolve a comunidade de destino sem paroquia.endereco; o
      // frontend não pode depender desse corpo para renderizar o card.
      pessoaAtual = { ...pessoaComComunidade, comunidade: comunidadeDestino };
      req.reply({
        statusCode: 200,
        body: { id: 20, numeroDaComunidade: 7, paroquia: { id: 2 } },
      });
    }).as("moverPessoa");

    cy.visit("/dashboard/pessoas/1");
    cy.wait("@pessoa");

    cy.contains("button", "Mover para outra comunidade").click();
    cy.wait("@paroquias");

    cy.get("button#motivo-movimentacao").should("contain.text", "Transferência");

    selecionarDestino();

    cy.contains("Paróquia Destino").should("be.visible");
    cy.contains("button", /^Mover$/).should("be.enabled").click();

    cy.wait("@moverPessoa");
    cy.wait("@pessoa");

    cy.contains("Pessoa movida").should("be.visible");
    cy.contains("Paróquia Destino").should("be.visible");
    cy.contains("Campinas / SP").should("be.visible");
  });

  it("envia CORRECAO_CADASTRO quando esse motivo é selecionado", () => {
    let pessoaAtual = pessoaComComunidade;

    interceptarComuns();
    cy.intercept("GET", "/api/ambrosio/pessoa/1", (req) => {
      req.reply({ statusCode: 200, body: pessoaAtual });
    }).as("pessoa");

    cy.intercept(
      "GET",
      "/api/ambrosio/comunidade?paroquiaId=2&numeroDaComunidade=7",
      { statusCode: 200, body: { data: [comunidadeDestino] } },
    ).as("buscaComunidade");

    cy.intercept("PATCH", "/api/ambrosio/comunidade/20/pessoa/1", (req) => {
      expect(req.body.motivo).to.equal("CORRECAO_CADASTRO");
      pessoaAtual = { ...pessoaComComunidade, comunidade: comunidadeDestino };
      req.reply({ statusCode: 200, body: { id: 20 } });
    }).as("moverPessoa");

    cy.visit("/dashboard/pessoas/1");
    cy.wait("@pessoa");

    cy.contains("button", "Mover para outra comunidade").click();
    cy.wait("@paroquias");

    selecionarDestino();

    cy.get("button#motivo-movimentacao").click();
    cy.contains('[role="option"]', "Cadastro feito na comunidade errada").click();

    cy.contains("button", /^Mover$/).click();
    cy.wait("@moverPessoa");
  });

  it("mantém o dialog aberto e mostra erro quando a movimentação falha", () => {
    interceptarComuns();
    cy.intercept("GET", "/api/ambrosio/pessoa/1", {
      statusCode: 200,
      body: pessoaComComunidade,
    }).as("pessoa");

    cy.intercept(
      "GET",
      "/api/ambrosio/comunidade?paroquiaId=2&numeroDaComunidade=7",
      { statusCode: 200, body: { data: [comunidadeDestino] } },
    ).as("buscaComunidade");

    cy.intercept("PATCH", "/api/ambrosio/comunidade/20/pessoa/1", {
      statusCode: 403,
      body: { message: "Usuário não tem permissão" },
    }).as("moverPessoa");

    cy.visit("/dashboard/pessoas/1");
    cy.wait("@pessoa");

    cy.contains("button", "Mover para outra comunidade").click();
    cy.wait("@paroquias");

    selecionarDestino();

    cy.contains("button", /^Mover$/).click();
    cy.wait("@moverPessoa");

    cy.contains("Erro ao mover pessoa de comunidade").should("be.visible");
    cy.contains("button", /^Mover$/).should("be.visible");
  });

  it("desabilita a confirmação quando nenhum destino é encontrado", () => {
    interceptarComuns();
    cy.intercept("GET", "/api/ambrosio/pessoa/1", {
      statusCode: 200,
      body: pessoaComComunidade,
    }).as("pessoa");

    cy.intercept(
      "GET",
      "/api/ambrosio/comunidade?paroquiaId=2&numeroDaComunidade=7",
      { statusCode: 200, body: { data: [] } },
    ).as("buscaComunidade");

    cy.visit("/dashboard/pessoas/1");
    cy.wait("@pessoa");

    cy.contains("button", "Mover para outra comunidade").click();
    cy.wait("@paroquias");

    selecionarDestino();

    cy.contains("Comunidade de destino nao encontrada").should("be.visible");
    cy.contains("button", /^Mover$/).should("be.disabled");
  });
});
