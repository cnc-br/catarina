describe("Equipe - paróquias", () => {
  const paroquiaSaoJose = {
    id: 1,
    descricao: "Paróquia São José",
    diocese: { id: 1, descricao: "Diocese de São Paulo" },
    endereco: {
      cidade: { nome: "São Paulo", estado: { sigla: "SP" } },
    },
  };
  const paroquiaSantaCruz = {
    id: 2,
    descricao: "Paróquia Santa Cruz",
    diocese: { id: 2, descricao: "Diocese de Campinas" },
    endereco: {
      cidade: { nome: "Campinas", estado: { sigla: "SP" } },
    },
  };
  const pessoa = {
    id: 5,
    nome: "João Silva",
    situacaoReligiosa: { id: 1, descricao: "Irmão" },
  };
  const carismaEquipe = {
    id: 1,
    pessoa: { id: 5, nome: "João Silva", casal: false },
    carisma: { id: 1, descricao: "Catequista", tipo: "SERVICO" },
  };
  const equipe = {
    id: 10,
    descricao: "Equipe de Catequese",
    tipoEquipe: { id: 1, descricao: "Catequese" },
    pessoas: [pessoa],
    paroquias: [paroquiaSaoJose],
    observacao: "",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  };

  beforeEach(() => {
    cy.login();
  });

  const interceptarConfiguracoes = () => {
    cy.intercept("GET", "/api/ambrosio/configuracoes/tipoEquipe", {
      statusCode: 200,
      body: { data: [{ id: 1, descricao: "Catequese" }] },
    }).as("tiposEquipe");

    cy.intercept("GET", "/api/ambrosio/configuracoes/carismas/equipe", {
      statusCode: 200,
      body: { data: [carismaEquipe] },
    }).as("carismasEquipe");

    cy.intercept("GET", "/api/ambrosio/paroquia", {
      statusCode: 200,
      body: { data: [paroquiaSaoJose, paroquiaSantaCruz] },
    }).as("paroquias");
  };

  const preencherCamposObrigatorios = () => {
    cy.get('input[placeholder="Descrição ..."]').type("Equipe Teste");
    cy.get('button[role="combobox"]').first().click();
    cy.contains('[role="option"]', "Catequese").click();
  };

  it("lista as paróquias e bloqueia o submit sem seleção", () => {
    interceptarConfiguracoes();
    cy.intercept("POST", "/api/ambrosio/equipe").as("criarEquipe");

    cy.visit("/dashboard/equipes/novo");
    cy.wait("@paroquias");

    cy.contains("Paróquia São José").should("be.visible");
    cy.contains("Paróquia Santa Cruz").should("be.visible");
    cy.contains("São Paulo/SP").should("be.visible");
    cy.contains("Campinas/SP").should("be.visible");
    cy.contains("table", "Paróquia São José").should("have.class", "text-sm");
    cy.get("form").parent().should("have.class", "max-w-3xl");

    preencherCamposObrigatorios();
    cy.contains("button", "Salvar").click();

    cy.contains("Selecione ao menos uma paróquia").should("be.visible");
    cy.get("@criarEquipe.all").should("have.length", 0);
  });

  it("envia paróquias e catequistas no POST", () => {
    interceptarConfiguracoes();
    cy.intercept("POST", "/api/ambrosio/equipe", (req) => {
      expect(req.body.paroquias).to.deep.equal([1]);
      expect(req.body.pessoasComCarismaEquipeId).to.deep.equal([5]);
      req.reply({ statusCode: 201, body: { data: { id: 99 } } });
    }).as("criarEquipe");

    cy.intercept("GET", "/api/ambrosio/equipe/99", {
      statusCode: 200,
      body: { ...equipe, id: 99 },
    }).as("equipeCriada");

    cy.visit("/dashboard/equipes/novo");
    cy.wait("@paroquias");

    preencherCamposObrigatorios();
    cy.get('input[aria-label="Selecionar Paróquia São José"]').check();
    cy.get('input[placeholder="Buscar catequista..."]').type("João");
    cy.contains("tr", "João Silva").find("button").click();
    cy.contains("button", "Salvar").click();

    cy.wait("@criarEquipe");
    cy.url().should("include", "/dashboard/equipes/99");
  });

  it("exibe estado vazio quando não há paróquias", () => {
    cy.intercept("GET", "/api/ambrosio/configuracoes/tipoEquipe", {
      statusCode: 200,
      body: { data: [] },
    });
    cy.intercept("GET", "/api/ambrosio/configuracoes/carismas/equipe", {
      statusCode: 200,
      body: { data: [] },
    });
    cy.intercept("GET", "/api/ambrosio/paroquia", {
      statusCode: 200,
      body: { data: [] },
    }).as("paroquiasVazias");

    cy.visit("/dashboard/equipes/novo");
    cy.wait("@paroquiasVazias");

    cy.contains("Nenhuma paróquia disponível").should("be.visible");
  });

  it("bloqueia o submit quando o carregamento de paróquias falha", () => {
    cy.intercept("GET", "/api/ambrosio/configuracoes/tipoEquipe", {
      statusCode: 200,
      body: { data: [] },
    });
    cy.intercept("GET", "/api/ambrosio/configuracoes/carismas/equipe", {
      statusCode: 200,
      body: { data: [] },
    });
    cy.intercept("GET", "/api/ambrosio/paroquia", {
      statusCode: 500,
      body: { message: "erro" },
    }).as("paroquiasErro");

    cy.visit("/dashboard/equipes/novo");
    cy.wait("@paroquiasErro");

    cy.contains("Erro ao carregar as paróquias").should("be.visible");
    cy.contains("button", "Salvar").should("be.disabled");
  });

  it("pré-seleciona paróquias e catequistas na edição e envia no PATCH", () => {
    interceptarConfiguracoes();
    cy.intercept("GET", "/api/ambrosio/equipe/10", {
      statusCode: 200,
      body: equipe,
    }).as("equipe");

    cy.intercept("PATCH", "/api/ambrosio/equipe/10", (req) => {
      expect(req.body.paroquias).to.deep.equal([1]);
      expect(req.body.pessoasComCarismaEquipeId).to.deep.equal([5]);
      req.reply({ statusCode: 200, body: { data: equipe } });
    }).as("editarEquipe");

    cy.visit("/dashboard/equipes/10");
    cy.wait("@equipe");
    cy.wait("@paroquias");

    cy.contains("button", "Editar equipe").click();

    cy.get('input[aria-label="Selecionar Paróquia São José"]').should(
      "be.checked",
    );
    cy.contains("label", "Catequistas selecionados")
      .parent()
      .contains("João Silva")
      .should("be.visible");

    cy.contains("button", "Salvar").click();
    cy.wait("@editarEquipe");
  });

  it("exibe as paróquias atendidas no detalhe", () => {
    interceptarConfiguracoes();
    cy.intercept("GET", "/api/ambrosio/equipe/10", {
      statusCode: 200,
      body: equipe,
    }).as("equipe");

    cy.visit("/dashboard/equipes/10");
    cy.wait("@equipe");

    cy.contains("Paróquias atendidas").should("be.visible");
    cy.contains("Paróquia São José").should("be.visible");
    cy.contains("São Paulo/SP").should("be.visible");
    cy.contains("Diocese de São Paulo").should("be.visible");
  });

  it("exibe estado vazio no detalhe quando não há paróquias", () => {
    interceptarConfiguracoes();
    cy.intercept("GET", "/api/ambrosio/equipe/11", {
      statusCode: 200,
      body: { ...equipe, id: 11, paroquias: [] },
    }).as("equipeSemParoquias");

    cy.visit("/dashboard/equipes/11");
    cy.wait("@equipeSemParoquias");

    cy.contains("Nenhuma paróquia vinculada").should("be.visible");
  });
});
