describe("Comunidade - equipe na etapa", () => {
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
    descricao: "Paróquia São José - Com. 1 - Equipe 1 - (João Silva)",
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
    descricao: "Paróquia São José - Com. 1 - Equipe 2 - (Maria Silva)",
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

  const etapaComEquipe = {
    id: 100,
    comunidadeId: 9,
    etapa: { id: 1, descricao: "Shemá Israel", parteEtapa: "PRE_CATECUMENATO" },
    equipe,
    dataInicio: "2026-01-10T00:00:00.000Z",
    localConvivencia: "Nuporanga - SP",
    observacao: "",
    createdAt: "2026-01-10T00:00:00.000Z",
    updatedAt: "2026-01-10T00:00:00.000Z",
  };

  const etapaSemEquipe = {
    id: 101,
    comunidadeId: 9,
    etapa: { id: 2, descricao: "Batismo", parteEtapa: "CATECUMENATO" },
    dataInicio: "2026-02-10T00:00:00.000Z",
    localConvivencia: "Nuporanga - SP",
    observacao: "",
    createdAt: "2026-02-10T00:00:00.000Z",
    updatedAt: "2026-02-10T00:00:00.000Z",
  };

  beforeEach(() => {
    cy.login();
  });

  const interceptarComuns = () => {
    cy.intercept("GET", "/api/ambrosio/configuracoes/etapas", {
      statusCode: 200,
      body: {
        data: [
          { id: 1, descricao: "Shemá Israel" },
          { id: 2, descricao: "Batismo" },
        ],
      },
    }).as("etapas");
  };

  const abrirDialogNovaEtapa = () => {
    cy.contains("button", "Nova etapa").click();
    cy.get('[role="dialog"]').should("be.visible");
  };

  it("carrega as equipes da paróquia com os filtros ao abrir o dialog", () => {
    interceptarComuns();
    cy.intercept("GET", "/api/ambrosio/comunidade/9", {
      statusCode: 200,
      body: comunidadeBase,
    }).as("comunidade");
    cy.intercept("GET", "/api/ambrosio/equipe?*", (req) => {
      expect(req.query.paroquiaId).to.equal("1");
      expect(req.query.tipoEquipeId).to.equal("1");
      req.reply({ statusCode: 200, body: { data: [equipe, outraEquipe] } });
    }).as("equipes");

    cy.visit("/dashboard/comunidades/9");
    cy.wait("@comunidade");
    abrirDialogNovaEtapa();
    cy.wait("@equipes");

    cy.get('[role="dialog"]').within(() => {
      cy.contains(equipe.descricao).should("be.visible");
      cy.contains(outraEquipe.descricao).should("be.visible");
      cy.contains("Equipe que conduziu a etapa (histórico)").should(
        "be.visible",
      );
      cy.contains("Não altera a equipe que leva a comunidade").should(
        "be.visible",
      );
      cy.contains("Responsável").should("not.exist");
      cy.contains("Catequistas").should("not.exist");
    });
  });

  it("mantém seleção única e envia equipeId no POST", () => {
    interceptarComuns();
    cy.intercept("GET", "/api/ambrosio/comunidade/9", {
      statusCode: 200,
      body: comunidadeBase,
    }).as("comunidade");
    cy.intercept("GET", "/api/ambrosio/equipe?*", {
      statusCode: 200,
      body: { data: [equipe, outraEquipe] },
    }).as("equipes");
    cy.intercept("POST", "/api/ambrosio/comunidade/9/etapa", (req) => {
      expect(req.body.equipeId).to.equal(11);
      req.reply({ statusCode: 201, body: { data: { id: 102 } } });
    }).as("criarEtapa");

    cy.visit("/dashboard/comunidades/9");
    cy.wait("@comunidade");
    abrirDialogNovaEtapa();
    cy.wait("@equipes");

    cy.get('[role="dialog"]').within(() => {
      cy.get(`input[aria-label="Selecionar ${equipe.descricao}"]`).check();
      cy.get(`input[aria-label="Selecionar ${outraEquipe.descricao}"]`).check();
      cy.get(`input[aria-label="Selecionar ${equipe.descricao}"]`).should(
        "not.be.checked",
      );
      cy.get(`input[aria-label="Selecionar ${outraEquipe.descricao}"]`).should(
        "be.checked",
      );
      cy.contains("button", "Salvar").click();
    });

    cy.wait("@criarEtapa");
  });

  it("não envia equipeId quando nenhuma equipe é selecionada", () => {
    interceptarComuns();
    cy.intercept("GET", "/api/ambrosio/comunidade/9", {
      statusCode: 200,
      body: comunidadeBase,
    }).as("comunidade");
    cy.intercept("GET", "/api/ambrosio/equipe?*", {
      statusCode: 200,
      body: { data: [equipe] },
    }).as("equipes");
    cy.intercept("POST", "/api/ambrosio/comunidade/9/etapa", (req) => {
      expect(req.body).to.not.have.property("equipeId");
      req.reply({ statusCode: 201, body: { data: { id: 102 } } });
    }).as("criarEtapa");

    cy.visit("/dashboard/comunidades/9");
    cy.wait("@comunidade");
    abrirDialogNovaEtapa();
    cy.wait("@equipes");

    cy.get('[role="dialog"]').within(() => {
      cy.contains("button", "Salvar").click();
    });

    cy.wait("@criarEtapa");
  });

  it("exibe estado vazio quando a paróquia não possui equipes", () => {
    interceptarComuns();
    cy.intercept("GET", "/api/ambrosio/comunidade/9", {
      statusCode: 200,
      body: comunidadeBase,
    }).as("comunidade");
    cy.intercept("GET", "/api/ambrosio/equipe?*", {
      statusCode: 200,
      body: { data: [] },
    }).as("equipes");

    cy.visit("/dashboard/comunidades/9");
    cy.wait("@comunidade");
    abrirDialogNovaEtapa();
    cy.wait("@equipes");

    cy.get('[role="dialog"]').within(() => {
      cy.contains("Nenhuma equipe encontrada para esta paróquia.").should(
        "be.visible",
      );
    });
  });

  it("exibe aviso quando o carregamento de equipes falha e permite salvar sem equipe", () => {
    interceptarComuns();
    cy.intercept("GET", "/api/ambrosio/comunidade/9", {
      statusCode: 200,
      body: comunidadeBase,
    }).as("comunidade");
    cy.intercept("GET", "/api/ambrosio/equipe?*", {
      statusCode: 500,
      body: { message: "erro" },
    }).as("equipesErro");
    cy.intercept("POST", "/api/ambrosio/comunidade/9/etapa", (req) => {
      expect(req.body).to.not.have.property("equipeId");
      req.reply({ statusCode: 201, body: { data: { id: 102 } } });
    }).as("criarEtapa");

    cy.visit("/dashboard/comunidades/9");
    cy.wait("@comunidade");
    abrirDialogNovaEtapa();
    cy.wait("@equipesErro");

    cy.get('[role="dialog"]').within(() => {
      cy.contains("Não foi possível carregar as equipes").should("be.visible");
      cy.contains("button", "Salvar").click();
    });

    cy.wait("@criarEtapa");
  });

  it("pré-seleciona a equipe na edição e envia equipeId no PATCH", () => {
    interceptarComuns();
    cy.intercept("GET", "/api/ambrosio/comunidade/9", {
      statusCode: 200,
      body: {
        ...comunidadeBase,
        comunidadeEtapas: [etapaComEquipe],
      },
    }).as("comunidade");
    cy.intercept("GET", "/api/ambrosio/equipe?*", {
      statusCode: 200,
      body: { data: [equipe, outraEquipe] },
    }).as("equipes");
    cy.intercept("PATCH", "/api/ambrosio/comunidade/9/etapa/100", (req) => {
      expect(req.body.equipeId).to.equal(10);
      req.reply({ statusCode: 200, body: { data: etapaComEquipe } });
    }).as("editarEtapa");

    cy.visit("/dashboard/comunidades/9");
    cy.wait("@comunidade");

    cy.contains("tr", "Shemá Israel").contains("button", "Editar").click();
    cy.wait("@equipes");

    cy.get('[role="dialog"]').within(() => {
      cy.get(`input[aria-label="Selecionar ${equipe.descricao}"]`).should(
        "be.checked",
      );
      cy.contains("button", "Editar").click();
    });

    cy.wait("@editarEtapa");
  });

  it("busca os catequistas da equipe quando a etapa não os traz no payload", () => {
    interceptarComuns();
    cy.intercept("GET", "/api/ambrosio/comunidade/9", {
      statusCode: 200,
      body: {
        ...comunidadeBase,
        comunidadeEtapas: [
          { ...etapaComEquipe, equipe: { ...equipe, pessoas: [] } },
        ],
      },
    }).as("comunidade");
    cy.intercept("GET", "/api/ambrosio/equipe/10", {
      statusCode: 200,
      body: equipe,
    }).as("equipeDetalhe");

    cy.visit("/dashboard/comunidades/9");
    cy.wait("@comunidade");
    cy.wait("@equipeDetalhe");

    cy.contains("tr", "Shemá Israel").within(() => {
      cy.contains(equipe.descricao).should("be.visible");
      cy.contains("João Silva, Maria Silva").should("be.visible");
      cy.contains("Sem catequistas").should("not.exist");
    });
  });

  it("exibe a equipe e os catequistas na tabela de etapas", () => {
    interceptarComuns();
    cy.intercept("GET", "/api/ambrosio/comunidade/9", {
      statusCode: 200,
      body: {
        ...comunidadeBase,
        comunidadeEtapas: [etapaComEquipe, etapaSemEquipe],
      },
    }).as("comunidade");

    cy.visit("/dashboard/comunidades/9");
    cy.wait("@comunidade");

    cy.contains("tr", "Shemá Israel").within(() => {
      cy.contains(equipe.descricao).should("be.visible");
      cy.contains("João Silva, Maria Silva").should("be.visible");
    });

    cy.contains("tr", "Batismo").within(() => {
      cy.contains("Não informado").should("be.visible");
    });
  });
});
