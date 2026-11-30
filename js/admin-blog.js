document.addEventListener("DOMContentLoaded", () => {
    const SENHA_CORRETA = "4321";
    const API_URL = ["https:/", "api.github.com", "repos", "daniko1503", "si-sindicato", "contents", "index.html"].join("/");

    const formNoticia = document.getElementById("form-github-noticia");
    const btnCarregar = document.getElementById("btn-carregar-noticias");
    const listaContainer = document.getElementById("lista-noticias-admin");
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

    function dataAtual() {
        const meses = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
        const h = new Date();
        return h.getDate() + " de " + meses[h.getMonth()] + " de " + h.getFullYear();
    }

    if (formNoticia) {
        formNoticia.addEventListener("submit", async (e) => {
            e.preventDefault();
            const token = validar();
            if (!token) return;

            const categoria = document.getElementById("noticia-categoria").value;
            const titulo = document.getElementById("noticia-titulo").value.trim();
            const resumo = document.getElementById("noticia-resumo").value.trim();
            const link = document.getElementById("noticia-link").value.trim();

            const btn = document.getElementById("btn-salvar-noticia");
            btn.disabled = true;
            status.style.color = "#0056b3";
            status.innerText = "Publicando notícia no blog.html...";

            try {
                const response = await fetch(API_URL, {
                    headers: { "Authorization": "Bearer " + token, "Accept": "application/vnd.github.v3+json" }
                });
                if (!response.ok) throw new Error("Arquivo blog.html não encontrado ou token inválido.");

                const fileData = await response.json();
                const rawContent = decodeURIComponent(escape(atob(fileData.content)));

                const marcador = "<!-- INICIO LISTA NOTICIAS -->";
                if (!rawContent.includes(marcador)) {
                    throw new Error("Adicione <!-- INICIO LISTA NOTICIAS --> no blog.html antes de publicar.");
                }

                const linkHtml = link ? '\n                <a href="' + link + '" target="_blank" class="ler-mais">Acessar documento / link →</a>' : "";
                const novoCard =
                    marcador + '\n\n' +
                    '                <article class="card-noticia">\n' +
                    '                    <span class="categoria" style="background: #0d3b66; color:#fff; padding:2px 8px; border-radius:3px; font-size:0.8rem;">' + categoria + '</span>\n' +
                    '                    <h3 style="margin-top:10px;">' + titulo + '</h3>\n' +
                    '                    <p class="data">' + dataAtual() + '</p>\n' +
                    '                    <p>' + resumo.replace(/\n/g, "<br>") + '</p>' + linkHtml + '\n' +
                    '                </article>';

                const conteudoModificado = rawContent.replace(marcador, novoCard);

                const updateResponse = await fetch(API_URL, {
                    method: "PUT",
                    headers: { "Authorization": "Bearer " + token, "Content-Type": "application/json", "Accept": "application/vnd.github.v3+json" },
                    body: JSON.stringify({
                        message: "📰 Nova notícia publicada: " + titulo,
                        content: btoa(unescape(encodeURIComponent(conteudoModificado))),
                        sha: fileData.sha
                    })
                });

                if (!updateResponse.ok) throw new Error("Erro ao salvar no blog.html.");

                status.style.color = "green";
                status.innerText = "✅ Notícia publicada com sucesso no Blog!";
                formNoticia.reset();
                if (listaContainer.innerHTML !== "") listarNoticias(token);
            } catch (error) {
                status.style.color = "red";
                status.innerText = "❌ Erro: " + error.message;
            } finally {
                btn.disabled = false;
            }
        });
    }

    async function listarNoticias(token) {
        listaContainer.innerHTML = "<p style='font-size:13px; color:#666;'>Buscando notícias...</p>";
        try {
            const response = await fetch(API_URL, {
                headers: { "Authorization": "Bearer " + token, "Accept": "application/vnd.github.v3+json" }
            });
            if (!response.ok) throw new Error("Erro ao ler blog.html. Verifique o token.");

            const fileData = await response.json();
            const rawContent = decodeURIComponent(escape(atob(fileData.content)));
            const match = rawContent.match(/<!-- INICIO LISTA NOTICIAS -->([\s\S]*?)<!-- FIM LISTA NOTICIAS -->/);

            if (!match) throw new Error("Adicione <!-- INICIO LISTA NOTICIAS --> e <!-- FIM LISTA NOTICIAS --> no blog.html.");

            const tempDiv = document.createElement("div");
            tempDiv.innerHTML = match[1];
            const artigos = tempDiv.querySelectorAll(".card-noticia");

            listaContainer.innerHTML = artigos.length === 0 ? "<p style='font-size:13px;'>Nenhuma notícia encontrada.</p>" : "";

            artigos.forEach((artigo, index) => {
                const titulo = artigo.querySelector("h3") ? artigo.querySelector("h3").textContent : "Sem título";
                const data = artigo.querySelector(".data") ? artigo.querySelector(".data").textContent : "";

                const item = document.createElement("div");
                item.className = "item-lista-admin";
                item.innerHTML = '<span>' + titulo + '<small>' + data + '</small></span><button type="button" class="btn-excluir-item">Excluir</button>';

                item.querySelector("button").addEventListener("click", () => {
                    if (confirm('Excluir a notícia "' + titulo + '"?')) excluirNoticia(token, index, titulo);
                });
                listaContainer.appendChild(item);
            });
        } catch (error) {
            listaContainer.innerHTML = "";
            status.style.color = "red";
            status.innerText = "❌ Erro: " + error.message;
        }
    }

    async function excluirNoticia(token, indice, titulo) {
        status.style.color = "#0056b3";
        status.innerText = "Excluindo notícia...";
        try {
            const response = await fetch(API_URL, {
                headers: { "Authorization": "Bearer " + token, "Accept": "application/vnd.github.v3+json" }
            });
            const fileData = await response.json();
            const rawContent = decodeURIComponent(escape(atob(fileData.content)));

            const regex = /(<!-- INICIO LISTA NOTICIAS -->)([\s\S]*?)(<!-- FIM LISTA NOTICIAS -->)/;
            const match = rawContent.match(regex);
            const tempDiv = document.createElement("div");
            tempDiv.innerHTML = match[2];

            const artigos = Array.from(tempDiv.querySelectorAll(".card-noticia"));
            artigos.splice(indice, 1);

            const novoInterno = artigos.map(a => "                " + a.outerHTML).join("\n\n");
            const modificado = rawContent.replace(regex, match[1] + "\n\n" + novoInterno + "\n\n                " + match[3]);

            const updateResponse = await fetch(API_URL, {
                method: "PUT",
                headers: { "Authorization": "Bearer " + token, "Content-Type": "application/json", "Accept": "application/vnd.github.v3+json" },
                body: JSON.stringify({
                    message: "🗑️ Notícia removida: " + titulo,
                    content: btoa(unescape(encodeURIComponent(modificado))),
                    sha: fileData.sha
                })
            });

            if (!updateResponse.ok) throw new Error("Erro ao salvar exclusão.");
            status.style.color = "green";
            status.innerText = "✅ Notícia excluída com sucesso!";
            listarNoticias(token);
        } catch (error) {
            status.style.color = "red";
            status.innerText = "❌ Erro: " + error.message;
        }
    }

    if (btnCarregar) {
        btnCarregar.addEventListener("click", () => {
            const token = validar();
            if (token) listarNoticias(token);
        });
    }
});
