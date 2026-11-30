document.addEventListener("DOMContentLoaded", () => {
    const SENHA_CORRETA = "4321";
    const API_URL = ["https:/", "api.github.com", "repos", "daniko1503", "si-sindicato", "contents", "index.html"].join("/");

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

    if (btnSalvarVisibilidade) {
        btnSalvarVisibilidade.addEventListener("click", async () => {
            const token = validar();
            if (!token) return;

            const checkboxes = document.querySelectorAll(".check-visivel-convenio");
            btnSalvarVisibilidade.disabled = true;
            status.style.color = "#0056b3";
            status.innerText = "Salvando seleção no index.html...";

            try {
                const response = await fetch(API_URL, {
                    headers: { "Authorization": "Bearer " + token, "Accept": "application/vnd.github.v3+json" }
                });
                const fileData = await response.json();
                const rawContent = decodeURIComponent(escape(atob(fileData.content)));

                const regex = /(<!-- INICIO CONVENIOS -->)([\s\S]*?)(<!-- FIM CONVENIOS -->)/;
                const match = rawContent.match(regex);
                const tempDiv = document.createElement("div");
                tempDiv.innerHTML = match[2];
                const cards = Array.from(tempDiv.querySelectorAll(".card-convenio"));

                checkboxes.forEach(cb => {
                    const idx = parseInt(cb.getAttribute("data-index"), 10);
                    if (cards[idx]) {
                        cb.checked ? cards[idx].classList.remove("esconde") : cards[idx].classList.add("esconde");
                    }
                });

                const novoInterno = cards.map(c => "        " + c.outerHTML).join("\n");
                const modificado = rawContent.replace(regex, match[1] + "\n" + novoInterno + "\n        " + match[3]);

                const updateResponse = await fetch(API_URL, {
                    method: "PUT",
                    headers: { "Authorization": "Bearer " + token, "Content-Type": "application/json", "Accept": "application/vnd.github.v3+json" },
                    body: JSON.stringify({
                        message: "✅ Seleção de convênios atualizada",
                        content: btoa(unescape(encodeURIComponent(modificado))),
                        sha: fileData.sha
                    })
                });

                if (!updateResponse.ok) throw new Error("Erro ao salvar seleção.");
                status.style.color = "green";
                status.innerText = "✅ Seleção salva com sucesso!";
            } catch (error) {
                status.style.color = "red";
                status.innerText = "❌ Erro: " + error.message;
            } finally {
                btnSalvarVisibilidade.disabled = false;
            }
        });
    }

    window.excluirConvenioAdmin = async function(token, indice, titulo) {
        status.style.color = "#0056b3";
        status.innerText = 'Excluindo "' + titulo + '"...';
        try {
            const response = await fetch(API_URL, {
                headers: { "Authorization": "Bearer " + token, "Accept": "application/vnd.github.v3+json" }
            });
            const fileData = await response.json();
            const rawContent = decodeURIComponent(escape(atob(fileData.content)));

            const regex = /(<!-- INICIO CONVENIOS -->)([\s\S]*?)(<!-- FIM CONVENIOS -->)/;
            const match = rawContent.match(regex);
            const tempDiv = document.createElement("div");
            tempDiv.innerHTML = match[2];

            const cards = Array.from(tempDiv.querySelectorAll(".card-convenio"));
            cards.splice(indice, 1);

            const novoInterno = cards.map(c => "        " + c.outerHTML).join("\n");
            const modificado = rawContent.replace(regex, match[1] + "\n" + novoInterno + "\n        " + match[3]);

            const updateResponse = await fetch(API_URL, {
                method: "PUT",
                headers: { "Authorization": "Bearer " + token, "Content-Type": "application/json", "Accept": "application/vnd.github.v3+json" },
                body: JSON.stringify({
                    message: "🗑️ Convênio removido: " + titulo,
                    content: btoa(unescape(encodeURIComponent(modificado))),
                    sha: fileData.sha
                })
            });

            if (!updateResponse.ok) throw new Error("Erro ao excluir convênio.");
            status.style.color = "green";
            status.innerText = '✅ Convênio "' + titulo + '" removido!';
            if (window.listarConveniosAdmin) window.listarConveniosAdmin(token);
        } catch (error) {
            status.style.color = "red";
            status.innerText = "❌ Erro: " + error.message;
        }
    };
});
