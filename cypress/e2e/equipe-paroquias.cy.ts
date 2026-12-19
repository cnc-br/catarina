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
    descricao: "Paróquia São José - Com. 1 - Equipe 2 - (João Silva)",
    tipoEquipe: { id: 1, descricao: "Catequese" },
    pessoas: [pessoa],
    paroquias: [paroquiaSaoJose],
    responsavelId: 5,
    numeroEquipeNaComunidade: 2,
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

  const selecionarTipoEquipe = () => {
    cy.get('button[role="combobox"]').first().click();
    cy.contains('[role="option"]', "Catequese").click();
  };

  const adicionarCatequista = () => {
    cy.wait("@carismasEquipe");
    cy.get('input[placeholder="Buscar catequista..."]').type("João");
    cy.contains("tr", "João Silva").find("button").click();
  };

  const selecionarResponsavel = () => {
    cy.contains("label", "Responsável")
      .parent()
      .find('button[role="combobox"]')
      .click();
    cy.contains('[role="option"]', "João Silva").click();
  };

  const campoNumero = () =>
    cy
      .contains("label", "Número da equipe na comunidade")
      .parent()
      .find("input");

  it("não exibe o campo de descrição e inicia o número em 1", () => {
    interceptarConfiguracoes();

    cy.visit("/dashboard/equipes/novo");
    cy.wait("@paroquias");

    cy.get('input[placeholder="Descrição ..."]').should("not.exist");
    campoNumero().should("have.value", "1");
  });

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

    selecionarTipoEquipe();
    adicionarCatequista();
    selecionarResponsavel();
    cy.contains("button", "Salvar").click();

    cy.contains("Selecione ao menos uma paróquia").should("be.visible");
    cy.get("@criarEquipe.all").should("have.length", 0);
  });

  it("exige a escolha do responsável", () => {
    interceptarConfiguracoes();
    cy.intercept("POST", "/api/ambrosio/equipe").as("criarEquipe");

    cy.visit("/dashboard/equipes/novo");
    cy.wait("@paroquias");

    selecionarTipoEquipe();
    adicionarCatequista();
    cy.get('input[aria-label="Selecionar Paróquia São José"]').check();
    cy.contains("button", "Salvar").click();

    cy.contains("Selecione o responsável").should("be.visible");
    cy.get("@criarEquipe.all").should("have.length", 0);
  });

  it("limpa o responsável ao remover o catequista da seleção", () => {
    interceptarConfiguracoes();

    cy.visit("/dashboard/equipes/novo");
    cy.wait("@paroquias");

    selecionarTipoEquipe();
    adicionarCatequista();
    selecionarResponsavel();

    cy.contains("label", "Catequistas selecionados")
      .parent()
      .contains("tr", "João Silva")
      .find("button")
      .click();

    cy.contains("label", "Responsável")
      .parent()
      .find('button[role="combobox"]')
      .should("contain.text", "Selecione o responsável");
  });

  it("envia paróquias, responsável e número no POST", () => {
    interceptarConfiguracoes();
    cy.intercept("POST", "/api/ambrosio/equipe", (req) => {
      expect(req.body.paroquias).to.deep.equal([1]);
      expect(req.body.pessoasComCarismaEquipeId).to.deep.equal([5]);
      expect(req.body.responsavelId).to.equal(5);
      expect(req.body.numeroEquipeNaComunidade).to.equal(1);
      expect(req.body).to.not.have.property("descricao");
      req.reply({
        statusCode: 201,
        body: { data: { id: 99, descricao: equipe.descricao } },
      });
    }).as("criarEquipe");

    cy.intercept("GET", "/api/ambrosio/equipe/99", {
      statusCode: 200,
      body: { ...equipe, id: 99 },
    }).as("equipeCriada");

    cy.visit("/dashboard/equipes/novo");
    cy.wait("@paroquias");

    selecionarTipoEquipe();
    adicionarCatequista();
    selecionarResponsavel();
    cy.get('input[aria-label="Selecionar Paróquia São José"]').check();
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

  it("pré-seleciona paróquias, responsável, número e catequistas na edição e envia no PATCH", () => {
    interceptarConfiguracoes();
    cy.intercept("GET", "/api/ambrosio/equipe/10", {
      statusCode: 200,
      body: equipe,
    }).as("equipe");

    cy.intercept("PATCH", "/api/ambrosio/equipe/10", (req) => {
      expect(req.body.paroquias).to.deep.equal([1]);
      expect(req.body.pessoasComCarismaEquipeId).to.deep.equal([5]);
      expect(req.body.responsavelId).to.equal(5);
      expect(req.body.numeroEquipeNaComunidade).to.equal(2);
      expect(req.body).to.not.have.property("descricao");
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
    cy.contains("label", "Responsável")
      .parent()
      .find('button[role="combobox"]')
      .should("contain.text", "João Silva");
    campoNumero().should("have.value", "2");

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
    cy.contains("Responsável: João Silva").should("be.visible");
    cy.contains("Nº na comunidade: 2").should("be.visible");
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
