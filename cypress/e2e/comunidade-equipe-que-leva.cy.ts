describe("Comunidade - equipe que leva a comunidade", () => {
  // O Radix Select/Dialog dispara um aviso benigno de ResizeObserver que o
  // Cypress trata como erro da aplicação; não é um defeito do fluxo testado.
  Cypress.on("uncaught:exception", (err) => {
    if (err.message.includes("ResizeObserver loop")) {
      return false;
    }
  });

  const paroquia = {
    id: 1,
    descricao: "Paróquia São José",
    diocese: { id: 1, descricao: "Diocese de São Paulo" },
    endereco: {
      cidade: { nome: "São Paulo", estado: { sigla: "SP" } },
    },
  };

  const etapaAtual = {
    id: 2,
    descricao: "Batismo",
    parteEtapa: "CATECUMENATO",
  };

  const equipe = {
    id: 10,
    descricao: "Paróquia São José - Com. 4 - Equipe 1 - (João Silva)",
    tipoEquipe: { id: 1, descricao: "Catequese" },
    pessoas: [
      { id: 5, nome: "João Silva" },
      { id: 6, nome: "Maria Silva" },
    ],
    paroquias: [paroquia],
    responsavelId: 5,
    numeroEquipeNaComunidade: 1,
    observacao: "",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  };

  const outraEquipe = {
    ...equipe,
    id: 11,
    descricao: "Paróquia São José - Com. 4 - Equipe 2 - (Maria Silva)",
    responsavelId: 6,
    numeroEquipeNaComunidade: 2,
  };

  const comunidadeBase = {
    id: 9,
    numeroDaComunidade: 4,
    quantidadeMembros: 30,
    observacao: null,
    etapaAtual,
    comunidadeEtapas: [],
    paroquia,
    carismas: [],
  };

  const comunidadeSemEquipe = {
    ...comunidadeBase,
    equipeQueLevaComunidade: null,
  };

  const comunidadeComEquipe = {
    ...comunidadeBase,
    equipeQueLevaComunidade: equipe,
  };

  beforeEach(() => {
    cy.login();
  });

  const interceptarEquipes = (equipes = [equipe, outraEquipe]) =>
    cy
      .intercept("GET", "/api/ambrosio/equipe?*", (req) => {
        expect(req.query.paroquiaId).to.equal("1");
        expect(req.query.tipoEquipeId).to.equal("1");
        req.reply({ statusCode: 200, body: { data: equipes } });
      })
      .as("equipes");

  const abrirEdicao = () => {
    cy.contains("button", "Editar").click();
    cy.get("form").should("be.visible");
  };

  const abrirSelectEquipe = () => {
    cy.get('button[role="combobox"]').click();
    cy.get('[role="option"]').should("have.length.at.least", 1);
  };

  const escolherEquipe = (descricao: string) => {
    abrirSelectEquipe();
    cy.get('[role="option"]').contains(descricao).click();
  };

  it("carrega as equipes da paróquia e lista as opções no formulário", () => {
    cy.intercept("GET", "/api/ambrosio/comunidade/9", {
      statusCode: 200,
      body: comunidadeSemEquipe,
    }).as("comunidade");
    interceptarEquipes();

    cy.visit("/dashboard/comunidades/9");
    cy.wait("@comunidade");
    abrirEdicao();
    cy.wait("@equipes");

    abrirSelectEquipe();

    cy.get('[role="option"]').contains("Sem equipe").should("be.visible");
    cy.get('[role="option"]').contains(equipe.descricao).should("be.visible");
    cy.get('[role="option"]')
      .contains(outraEquipe.descricao)
      .should("be.visible");
  });

  it("pré-seleciona a equipe atual e preserva quando o campo não é alterado", () => {
    cy.intercept("GET", "/api/ambrosio/comunidade/9", {
      statusCode: 200,
      body: comunidadeComEquipe,
    }).as("comunidade");
    // A equipe atual não vem na listagem filtrada da paróquia.
    interceptarEquipes([outraEquipe]);
    cy.intercept("PATCH", "/api/ambrosio/comunidade/9", (req) => {
      expect(req.body).to.not.have.property("equipeId");
      req.reply({ statusCode: 200, body: comunidadeComEquipe });
    }).as("salvarComunidade");

    cy.visit("/dashboard/comunidades/9");
    cy.wait("@comunidade");
    abrirEdicao();
    cy.wait("@equipes");

    cy.get('button[role="combobox"]').should("contain", equipe.descricao);
    cy.contains("button", "Salvar").click();
    cy.wait("@salvarComunidade");
  });

  it("envia equipeId null ao limpar a equipe", () => {
    cy.intercept("GET", "/api/ambrosio/comunidade/9", {
      statusCode: 200,
      body: comunidadeComEquipe,
    }).as("comunidade");
    interceptarEquipes();
    cy.intercept("PATCH", "/api/ambrosio/comunidade/9", (req) => {
      expect(req.body.equipeId).to.equal(null);
      req.reply({
        statusCode: 200,
        body: { ...comunidadeComEquipe, equipeQueLevaComunidade: null },
      });
    }).as("salvarComunidade");

    cy.visit("/dashboard/comunidades/9");
    cy.wait("@comunidade");
    abrirEdicao();
    cy.wait("@equipes");

    escolherEquipe("Sem equipe");
    cy.contains("button", "Salvar").click();
    cy.wait("@salvarComunidade");
  });

  it("envia o novo equipeId ao trocar a equipe", () => {
    cy.intercept("GET", "/api/ambrosio/comunidade/9", {
      statusCode: 200,
      body: comunidadeComEquipe,
    }).as("comunidade");
    interceptarEquipes();
    cy.intercept("PATCH", "/api/ambrosio/comunidade/9", (req) => {
      expect(req.body.equipeId).to.equal(outraEquipe.id);
      req.reply({
        statusCode: 200,
        body: { ...comunidadeComEquipe, equipeQueLevaComunidade: outraEquipe },
      });
    }).as("salvarComunidade");

    cy.visit("/dashboard/comunidades/9");
    cy.wait("@comunidade");
    abrirEdicao();
    cy.wait("@equipes");

    escolherEquipe(outraEquipe.descricao);
    cy.contains("button", "Salvar").click();
    cy.wait("@salvarComunidade");
  });

  it("cria comunidade com equipe enviando equipeId", () => {
    cy.intercept("GET", "/api/ambrosio/comunidade?paroquiaId=1", {
      statusCode: 200,
      body: { data: [] },
    }).as("ultimaComunidade");
    interceptarEquipes();
    cy.intercept("POST", "/api/ambrosio/comunidade", (req) => {
      expect(req.body.equipeId).to.equal(equipe.id);
      req.reply({ statusCode: 201, body: { id: 99 } });
    }).as("criarComunidade");
    cy.intercept("GET", "/api/ambrosio/comunidade/99", {
      statusCode: 200,
      body: { ...comunidadeSemEquipe, id: 99, equipeQueLevaComunidade: equipe },
    });

    cy.visit("/dashboard/comunidades/novo/1");
    cy.wait("@ultimaComunidade");
    cy.wait("@equipes");

    escolherEquipe(equipe.descricao);
    cy.contains("button", "Salvar").click();
    cy.wait("@criarComunidade");
  });

  it("cria comunidade sem equipe sem enviar equipeId", () => {
    cy.intercept("GET", "/api/ambrosio/comunidade?paroquiaId=1", {
      statusCode: 200,
      body: { data: [] },
    }).as("ultimaComunidade");
    interceptarEquipes();
    cy.intercept("POST", "/api/ambrosio/comunidade", (req) => {
      expect(req.body).to.not.have.property("equipeId");
      req.reply({ statusCode: 201, body: { id: 99 } });
    }).as("criarComunidade");
    cy.intercept("GET", "/api/ambrosio/comunidade/99", {
      statusCode: 200,
      body: { ...comunidadeSemEquipe, id: 99 },
    });

    cy.visit("/dashboard/comunidades/novo/1");
    cy.wait("@ultimaComunidade");
    cy.wait("@equipes");

    cy.contains("button", "Salvar").click();
    cy.wait("@criarComunidade");
  });

  it("exibe a equipe que leva a comunidade no detalhe", () => {
    cy.intercept("GET", "/api/ambrosio/comunidade/9", {
      statusCode: 200,
      body: {
        ...comunidadeComEquipe,
        carismas: [
          {
            id: 1,
            descricao: "Catequista",
            pessoas: [{ id: 5, nome: "João Silva" }],
          },
        ],
      },
    }).as("comunidade");

    cy.visit("/dashboard/comunidades/9");
    cy.wait("@comunidade");

    cy.contains("Equipe que leva a comunidade:")
      .parent()
      .contains(equipe.descricao)
      .should("be.visible");
    cy.contains("Carismas da comunidade").should("be.visible");
    cy.contains("Carismas da comunidade")
      .parent()
      .contains(equipe.descricao)
      .should("not.exist");
  });

  it("exibe estado vazio quando a comunidade não tem equipe no detalhe", () => {
    cy.intercept("GET", "/api/ambrosio/comunidade/9", {
      statusCode: 200,
      body: comunidadeSemEquipe,
    }).as("comunidade");

    cy.visit("/dashboard/comunidades/9");
    cy.wait("@comunidade");

    cy.contains("Equipe que leva a comunidade:")
      .parent()
      .contains("Sem equipe definida")
      .should("be.visible");
  });

  it("exibe a equipe e o estado vazio na listagem de comunidades", () => {
    cy.intercept("GET", "/api/ambrosio/comunidade", {
      statusCode: 200,
      body: { data: [comunidadeComEquipe, comunidadeSemEquipe] },
    }).as("comunidades");

    cy.visit("/dashboard/comunidades");
    cy.wait("@comunidades");

    cy.contains("th", "Equipe que leva a comunidade").should("be.visible");
    cy.contains("td", equipe.descricao).should("be.visible");
    cy.contains("td", "Sem equipe definida").should("be.visible");
  });

  it("trata 400 de equipeId exibindo a mensagem de validação", () => {
    cy.intercept("GET", "/api/ambrosio/comunidade/9", {
      statusCode: 200,
      body: comunidadeSemEquipe,
    }).as("comunidade");
    interceptarEquipes();
    cy.intercept("PATCH", "/api/ambrosio/comunidade/9", {
      statusCode: 400,
      body: { message: "equipeId deve ser um inteiro positivo" },
    }).as("salvarComunidade");

    cy.visit("/dashboard/comunidades/9");
    cy.wait("@comunidade");
    abrirEdicao();
    cy.wait("@equipes");

    escolherEquipe(equipe.descricao);
    cy.contains("button", "Salvar").click();
    cy.wait("@salvarComunidade");

    cy.contains("equipeId deve ser um inteiro positivo").should("be.visible");
    cy.contains("button", "Salvar").should("be.visible");
  });

  it("trata 403 de equipeId exibindo falta de permissão", () => {
    cy.intercept("GET", "/api/ambrosio/comunidade/9", {
      statusCode: 200,
      body: comunidadeSemEquipe,
    }).as("comunidade");
    interceptarEquipes();
    cy.intercept("PATCH", "/api/ambrosio/comunidade/9", {
      statusCode: 403,
      body: { message: "Forbidden" },
    }).as("salvarComunidade");

    cy.visit("/dashboard/comunidades/9");
    cy.wait("@comunidade");
    abrirEdicao();
    cy.wait("@equipes");

    escolherEquipe(equipe.descricao);
    cy.contains("button", "Salvar").click();
    cy.wait("@salvarComunidade");

    cy.contains("Você não tem permissão para cadastro").should("be.visible");
    cy.contains("button", "Salvar").should("be.visible");
  });

  it("trata 404 de equipe inexistente sem salvar a comunidade", () => {
    cy.intercept("GET", "/api/ambrosio/comunidade/9", {
      statusCode: 200,
      body: comunidadeSemEquipe,
    }).as("comunidade");
    interceptarEquipes();
    cy.intercept("PATCH", "/api/ambrosio/comunidade/9", {
      statusCode: 404,
      body: { message: "Equipe não encontrada" },
    }).as("salvarComunidade");

    cy.visit("/dashboard/comunidades/9");
    cy.wait("@comunidade");
    abrirEdicao();
    cy.wait("@equipes");

    escolherEquipe(equipe.descricao);
    cy.contains("button", "Salvar").click();
    cy.wait("@salvarComunidade");

    cy.contains("Equipe não encontrada").should("be.visible");
    cy.contains("button", "Salvar").should("be.visible");
  });

  it("exibe aviso quando o carregamento de equipes falha", () => {
    cy.intercept("GET", "/api/ambrosio/comunidade/9", {
      statusCode: 200,
      body: comunidadeSemEquipe,
    }).as("comunidade");
    cy.intercept("GET", "/api/ambrosio/equipe?*", {
      statusCode: 500,
      body: { message: "erro" },
    }).as("equipesErro");

    cy.visit("/dashboard/comunidades/9");
    cy.wait("@comunidade");
    abrirEdicao();
    cy.wait("@equipesErro");

    cy.contains("Não foi possível carregar as equipes").should("be.visible");
    cy.contains("button", "Salvar").should("be.visible");
  });
});
