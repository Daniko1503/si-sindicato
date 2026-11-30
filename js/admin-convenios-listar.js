document.addEventListener("DOMContentLoaded", () => {
    const SENHA_CORRETA = "4321";
    const API_URL = ["https:/", "api.github.com", "repos", "daniko1503", "si-sindicato", "contents", "index.html"].join("/");

    const formConvenio = document.getElementById("form-github-convenio");
    const btnCarregar = document.getElementById("btn-carregar-convenios");
    const listaContainer = document.getElementById("lista-convenios-admin");
    const btnSalvarVisibilidade = document.getElementById("btn-salvar-visibilidade-convenios");
    const status = document.getElementById("mensagem-status");

    function validar() {
        const senha = document.getElementById("senha-admin").value;
        const token = document.getElementById("token-github").value.trim();
        if (senha !== SENHA_CORRETA) {
            status.style.color = "red";
            status.innerText = "❌ Senha do painel incorreta!";
            return null;
        }
        if (!token) {
            status.style.color = "red";
            status.innerText = "❌ Cole o seu Token do GitHub no campo superior!";
            return null;
        }
        return token;
    }

    if (formConvenio) {
        formConvenio.addEventListener("submit", async (e) => {
            e.preventDefault();
            const token = validar();
            if (!token) return;

            const icone = document.getElementById("convenio-icone").value;
            const titulo = document.getElementById("convenio-titulo").value.trim();
            const desc = document.getElementById("convenio-desc").value.trim();
            const tag = document.getElementById("convenio-tag").value.trim();

            const btn = document.getElementById("btn-salvar-convenio");
            btn.disabled = true;
            status.style.color = "#0056b3";
            status.innerText = "Adicionando convênio...";

            try {
                const response = await fetch(API_URL, {
                    headers: { "Authorization": "Bearer " + token, "Accept": "application/vnd.github.v3+json" }
                });
                if (!response.ok) throw new Error("Token inválido ou erro ao ler index.html.");

                const fileData = await response.json();
                const rawContent = decodeURIComponent(escape(atob(fileData.content)));

                const marcadorFim = "<!-- FIM CONVENIOS -->";
                if (!rawContent.includes(marcadorFim)) {
                    throw new Error("Adicione <!-- INICIO CONVENIOS --> e <!-- FIM CONVENIOS --> no index.html.");
                }

                const novoCard =
                    '        <div class="card-convenio">\n' +
                    '            <div class="icone-convenio">' + icone + '</div>\n' +
                    '            <h3>' + titulo + '</h3>\n' +
                    '            <p>' + desc + '</p>\n' +
                    '            <span class="tag-desconto">' + tag + '</span>\n' +
                    '        </div>\n' +
                    '        ' + marcadorFim;

                const modificado = rawContent.replace(marcadorFim, novoCard);

                const updateResponse = await fetch(API_URL, {
                    method: "PUT",
                    headers: { "Authorization": "Bearer " + token, "Content-Type": "application/json", "Accept": "application/vnd.github.v3+json" },
                    body: JSON.stringify({
                        message: "🤝 Novo convênio: " + titulo,
                        content: btoa(unescape(encodeURIComponent(modificado))),
                        sha: fileData.sha
                    })
                });

                if (!updateResponse.ok) throw new Error("Erro ao salvar convênio.");

                status.style.color = "green";
                status.innerText = '✅ Convênio "' + titulo + '" adicionado com sucesso!';
                formConvenio.reset();
                if (listaContainer.innerHTML !== "") window.listarConveniosAdmin(token);
            } catch (error) {
                status.style.color = "red";
                status.innerText = "❌ Erro: " + error.message;
            } finally {
                btn.disabled = false;
            }
        });
    }

    window.listarConveniosAdmin = async function(token) {
        listaContainer.innerHTML = "<p style='font-size:13px; color:#666;'>Buscando convênios...</p>";
        if (btnSalvarVisibilidade) btnSalvarVisibilidade.classList.add("esconde");

        try {
            const response = await fetch(API_URL, {
                headers: { "Authorization": "Bearer " + token, "Accept": "application/vnd.github.v3+json" }
            });
            if (!response.ok) throw new Error("Erro ao acessar index.html. Verifique o token.");

            const fileData = await response.json();
            const rawContent = decodeURIComponent(escape(atob(fileData.content)));
            const match = rawContent.match(/<!-- INICIO CONVENIOS -->([\s\S]*?)<!-- FIM CONVENIOS -->/);

            if (!match) throw new Error("Marcadores <!-- INICIO CONVENIOS --> e <!-- FIM CONVENIOS --> não encontrados no index.html.");

            const tempDiv = document.createElement("div");
            tempDiv.innerHTML = match[1];
            const cards = tempDiv.querySelectorAll(".card-convenio");

            if (cards.length === 0) {
                listaContainer.innerHTML = "<p style='font-size:13px;'>Nenhum convênio cadastrado.</p>";
                return;
            }

            listaContainer.innerHTML = "<p style='font-size:12.5px; color:#555; margin-bottom:10px;'>Marque quais convênios serão <strong>exibidos</strong> no site:</p>";

            cards.forEach((card, index) => {
                const icone = card.querySelector(".icone-convenio") ? card.querySelector(".icone-convenio").textContent : "🤝";
                const titulo = card.querySelector("h3") ? card.querySelector("h3").textContent : "Sem título";
                const oculto = card.classList.contains("esconde");

                const item = document.createElement("div");
                item.className = "item-lista-admin";
                item.innerHTML =
                    '<label class="info-convenio-check">' +
                        '<input type="checkbox" class="check-visivel-convenio" data-index="' + index + '" ' + (!oculto ? "checked" : "") + '>' +
                        '<span>' + icone + ' ' + titulo +
                            '<span class="badge-status-visivel ' + (!oculto ? "status-ativo" : "status-oculto") + '">' + (!oculto ? "Visível" : "Oculto") + '</span>' +
                        '</span>' +
                    '</label>' +
                    '<button type="button" class="btn-excluir-item">Excluir</button>';

                const cb = item.querySelector("input");
                const badge = item.querySelector(".badge-status-visivel");
                cb.addEventListener("change", () => {
                    badge.textContent = cb.checked ? "Visível" : "Oculto";
                    badge.className = "badge-status-visivel " + (cb.checked ? "status-ativo" : "status-oculto");
                });

                item.querySelector("button").addEventListener("click", () => {
                    if (confirm('Excluir permanentemente "' + titulo + '"?')) window.excluirConvenioAdmin(token, index, titulo);
                });

                listaContainer.appendChild(item);
            });

            if (btnSalvarVisibilidade) btnSalvarVisibilidade.classList.remove("esconde");
        } catch (error) {
            listaContainer.innerHTML = "";
            status.style.color = "red";
            status.innerText = "❌ Erro: " + error.message;
        }
    };

    if (btnCarregar) {
        btnCarregar.addEventListener("click", () => {
            const token = validar();
            if (token) window.listarConveniosAdmin(token);
        });
    }
});
