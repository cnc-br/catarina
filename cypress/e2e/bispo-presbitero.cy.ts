describe("Bispo e presbítero", () => {
  beforeEach(() => {
    cy.login();
  });

  describe("Dialog Cadastrar sem CPF", () => {
    beforeEach(() => {
      cy.intercept("GET", "/api/ambrosio/configuracoes/situacaoReligiosa", {
        statusCode: 200,
        body: { data: [] },
      }).as("situacoesReligiosas");

      cy.visit("/dashboard/pessoas/novo");
      cy.wait("@situacoesReligiosas");
    });

    it("abre o dialog e fecha sem navegar", () => {
      cy.contains("button", "Cadastrar sem CPF").click();

      cy.contains("Cadastrar pessoa sem CPF").should("be.visible");
      cy.contains("button", "Bispo").should("be.visible");
      cy.contains("button", "Padre (Presbítero)").should("be.visible");

      cy.get("body").type("{esc}");

      cy.contains("Cadastrar pessoa sem CPF").should("not.exist");
      cy.url().should("include", "/dashboard/pessoas/novo");
    });

    it("navega para o cadastro de bispo", () => {
      cy.intercept("GET", "/api/ambrosio/diocese", {
        statusCode: 200,
        body: { data: [] },
      }).as("dioceses");

      cy.contains("button", "Cadastrar sem CPF").click();
      cy.contains("button", "Bispo").click();

      cy.url().should("include", "/dashboard/bispos/novo");
      cy.wait("@dioceses");
    });

    it("navega para o cadastro de presbítero", () => {
      cy.intercept("GET", "/api/ambrosio/paroquia", {
        statusCode: 200,
        body: { data: [] },
      }).as("paroquias");

      cy.contains("button", "Cadastrar sem CPF").click();
      cy.contains("button", "Padre (Presbítero)").click();

      cy.url().should("include", "/dashboard/presbiteros/novo");
      cy.wait("@paroquias");
    });
  });

  describe("Cadastro de bispo", () => {
    it("exibe toast quando o backend bloqueia o cadastro", () => {
      cy.intercept("GET", "/api/ambrosio/diocese", {
        statusCode: 200,
        body: { data: [] },
      }).as("dioceses");

      cy.intercept("POST", "/api/ambrosio/bispo", {
        statusCode: 403,
        body: { message: "Forbidden" },
      }).as("criarBispo");

      cy.visit("/dashboard/bispos/novo");
      cy.wait("@dioceses");

      cy.get('input[placeholder="Nome do bispo ..."]').type("Dom Pedro");
      cy.contains("button", "Salvar").click();

      cy.wait("@criarBispo");
      cy.contains(
        "Você não tem permissão para cadastrar ou editar bispos.",
      ).should("be.visible");
      cy.url().should("include", "/dashboard/bispos/novo");
    });

    it("cadastra bispo e redireciona para a listagem", () => {
      cy.intercept("GET", "/api/ambrosio/diocese", {
        statusCode: 200,
        body: { data: [{ id: 1, descricao: "Diocese de São Paulo" }] },
      }).as("dioceses");

      cy.intercept("POST", "/api/ambrosio/bispo", (req) => {
        expect(req.body).to.deep.equal({ nome: "Dom Pedro" });
        req.reply({
          statusCode: 201,
          body: { data: { id: 10, nome: "Dom Pedro" } },
        });
      }).as("criarBispo");

      cy.intercept("GET", "/api/ambrosio/pessoa*", {
        statusCode: 200,
        body: { data: [] },
      }).as("pessoas");

      cy.visit("/dashboard/bispos/novo");
      cy.wait("@dioceses");

      cy.get('input[placeholder="Nome do bispo ..."]').type("Dom Pedro");
      cy.contains("button", "Salvar").click();

      cy.wait("@criarBispo");
      cy.url().should("include", "/dashboard/pessoas");
    });
  });

  describe("Cadastro de presbítero", () => {
    it("cadastra presbítero e redireciona para a listagem", () => {
      cy.intercept("GET", "/api/ambrosio/paroquia", {
        statusCode: 200,
        body: { data: [{ id: 3, descricao: "Paróquia São José" }] },
      }).as("paroquias");

      cy.intercept("POST", "/api/ambrosio/presbitero", (req) => {
        expect(req.body).to.deep.equal({ nome: "Padre João" });
        req.reply({
          statusCode: 201,
          body: { data: { id: 20, nome: "Padre João" } },
        });
      }).as("criarPresbitero");

      cy.intercept("GET", "/api/ambrosio/pessoa*", {
        statusCode: 200,
        body: { data: [] },
      }).as("pessoas");

      cy.visit("/dashboard/presbiteros/novo");
      cy.wait("@paroquias");

      cy.get('input[placeholder="Nome do presbítero ..."]').type("Padre João");
      cy.contains("button", "Salvar").click();

      cy.wait("@criarPresbitero");
      cy.url().should("include", "/dashboard/pessoas");
    });
  });

  describe("Detalhe de bispo", () => {
    const bispo = {
      id: 10,
      nome: "Dom Pedro",
      tituloEclesial: "BISPO",
      diocese: { id: 1, descricao: "Diocese de São Paulo" },
    };

    beforeEach(() => {
      cy.intercept("GET", "/api/ambrosio/bispo/10", {
        statusCode: 200,
        body: { data: bispo },
      }).as("bispo");

      cy.intercept("GET", "/api/ambrosio/diocese", {
        statusCode: 200,
        body: { data: [{ id: 1, descricao: "Diocese de São Paulo" }] },
      }).as("dioceses");

      cy.visit("/dashboard/bispos/10");
      cy.wait("@bispo");
      cy.wait("@dioceses");
    });

    it("edita apenas o campo alterado", () => {
      cy.intercept("PATCH", "/api/ambrosio/bispo/10", (req) => {
        expect(req.body).to.deep.equal({ nome: "Dom Pedro II" });
        req.reply({
          statusCode: 200,
          body: { data: { ...bispo, nome: "Dom Pedro II" } },
        });
      }).as("editarBispo");

      cy.contains("button", "Editar dados").click();
      cy.get('input[placeholder="Nome do bispo ..."]')
        .clear()
        .type("Dom Pedro II");
      cy.contains("button", "Salvar alterações").click();

      cy.wait("@editarBispo");
      cy.contains("Dom Pedro II").should("be.visible");
    });

    it("remove a diocese e envia null", () => {
      cy.intercept("PATCH", "/api/ambrosio/bispo/10", (req) => {
        expect(req.body).to.deep.equal({ dioceseId: null });
        req.reply({
          statusCode: 200,
          body: { data: { ...bispo, diocese: undefined } },
        });
      }).as("editarBispo");

      cy.contains("button", "Editar dados").click();
      cy.contains("button", "Diocese de São Paulo").click();
      cy.contains('[role="option"]', "Diocese de São Paulo").click();
      cy.contains("button", "Salvar alterações").click();

      cy.wait("@editarBispo");
      cy.contains("Não informado").should("be.visible");
    });

    it("exclui e redireciona para a listagem", () => {
      cy.intercept("DELETE", "/api/ambrosio/bispo/10", {
        statusCode: 204,
        body: null,
      }).as("excluirBispo");

      cy.intercept("GET", "/api/ambrosio/pessoa*", {
        statusCode: 200,
        body: { data: [] },
      }).as("pessoas");

      cy.contains("button", "Excluir bispo").click();
      cy.get('[data-slot="alert-dialog-content"]')
        .contains("button", "Excluir")
        .click();

      cy.wait("@excluirBispo");
      cy.url().should("include", "/dashboard/pessoas");
    });
  });

  describe("Listagem unificada", () => {
    beforeEach(() => {
      cy.intercept("GET", "/api/ambrosio/pessoa*", {
        statusCode: 200,
        body: {
          server: "localhost/pessoa",
          total: 3,
          page: 1,
          limit: 5000,
          data: [
            {
              origem: "PESSOA",
              id: 1,
              nome: "Maria Silva",
              conhecidoPor: "Maria",
              situacaoReligiosa: { descricao: "Irmã" },
            },
            {
              origem: "BISPO",
              id: 10,
              nome: "Dom Pedro",
              tituloEclesial: "BISPO",
              diocese: { id: 1, descricao: "Diocese de São Paulo" },
            },
            {
              origem: "PRESBITERO",
              id: 20,
              nome: "Padre João",
              funcaoParoquial: "PAROCO",
              paroquia: { id: 3, descricao: "Paróquia São José" },
            },
          ],
        },
      }).as("pessoas");

      cy.visit("/dashboard/pessoas");
      cy.wait("@pessoas");
    });

    it("renderiza as três origens com a identificação Sem CPF", () => {
      cy.contains("Maria Silva").should("be.visible");
      cy.contains("Dom Pedro").should("be.visible");
      cy.contains("Padre João").should("be.visible");

      cy.get("tbody tr").eq(0).should("not.contain", "Sem CPF");
      cy.get("tbody tr").eq(1).contains("Sem CPF").should("be.visible");
      cy.get("tbody tr").eq(2).contains("Sem CPF").should("be.visible");
    });

    it("navega para o detalhe conforme a origem", () => {
      cy.contains("tr", "Maria Silva")
        .find("a")
        .should("have.attr", "href", "/dashboard/pessoas/1");

      cy.contains("tr", "Dom Pedro")
        .find("a")
        .should("have.attr", "href", "/dashboard/bispos/10");

      cy.contains("tr", "Padre João")
        .find("a")
        .should("have.attr", "href", "/dashboard/presbiteros/20");
    });
  });
});
