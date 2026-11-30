document.addEventListener("DOMContentLoaded", () => {
    const SENHA_CORRETA = "4321";
    const API_URL = ["https:/", "api.github.com", "repos", "daniko1503", "si-sindicato", "contents", "index.html"].join("/");

    const formAlerta = document.getElementById("form-github-alerta");
    const selectTipo = document.getElementById("tipo-alerta");
    const campoTextoAlerta = document.getElementById("novo-texto-alerta");
    const status = document.getElementById("mensagem-status");

    if (selectTipo && campoTextoAlerta) {
        selectTipo.addEventListener("change", () => {
            if (selectTipo.value === "esconde") {
                campoTextoAlerta.disabled = true;
                campoTextoAlerta.placeholder = "O alerta será ocultado do site.";
            } else {
                campoTextoAlerta.disabled = false;
                campoTextoAlerta.placeholder = "Ex: <strong>Assembleia:</strong> Quarta-feira...";
            }
        });
    }

    if (!formAlerta) return;

    formAlerta.addEventListener("submit", async (e) => {
        e.preventDefault();

        const senha = document.getElementById("senha-admin").value;
        const token = document.getElementById("token-github").value.trim();

        if (senha !== SENHA_CORRETA) {
            status.style.color = "red";
            status.innerText = "❌ Senha do painel incorreta!";
            return;
        }
        if (!token) {
            status.style.color = "red";
            status.innerText = "❌ Cole o seu Token do GitHub no campo superior!";
            return;
        }

        const novaClasse = selectTipo.value;
        const novoTexto = campoTextoAlerta.value.trim();

        if (novaClasse !== "esconde" && novoTexto === "") {
            status.style.color = "red";
            status.innerText = "❌ Digite o texto do alerta ou selecione a opção para ocultar!";
            return;
        }

        const btn = document.getElementById("btn-salvar-alerta");
        btn.disabled = true;
        status.style.color = "#0056b3";
        status.innerText = "Atualizando alerta no index.html...";

        try {
            const response = await fetch(API_URL, {
                headers: {
                    "Authorization": "Bearer " + token,
                    "Accept": "application/vnd.github.v3+json"
                }
            });

            if (!response.ok) throw new Error("Token inválido ou sem permissão.");

            const fileData = await response.json();
            const rawContent = decodeURIComponent(escape(atob(fileData.content)));

            let rotulo = "URGENTE";
            if (novaClasse === "alerta-informativo") rotulo = "INFORMAÇÃO";
            if (novaClasse === "alerta-sucesso") rotulo = "AVISO";

            const textoFinal = novaClasse === "esconde" ? "Nenhum aviso ativo no momento." : novoTexto;

            const novoBloco =
                '<!-- PAINEL DE AVISOS URGENTES -->\n' +
                '    <div class="' + novaClasse + '" id="painel-alerta">\n' +
                '        <div class="container alerta-content">\n' +
                '            <span class="badge-alerta">' + rotulo + '</span>\n' +
                '            <p>' + textoFinal + '</p>\n' +
                '            <button class="btn-fechar-alerta" id="fechar-alerta" aria-label="Fechar aviso">&times;</button>\n' +
                '        </div>\n' +
                '    </div>';

            const regexPainel = /<!-- PAINEL DE AVISOS URGENTES -->[\s\S]*?<div[^>]*id="painel-alerta"[\s\S]*?<\/div>\s*<\/div>/;

            if (!regexPainel.test(rawContent)) {
                throw new Error("Estrutura 'painel-alerta' não encontrada no index.html.");
            }

            const conteudoModificado = rawContent.replace(regexPainel, novoBloco);

            const updateResponse = await fetch(API_URL, {
                method: "PUT",
                headers: {
                    "Authorization": "Bearer " + token,
                    "Content-Type": "application/json",
                    "Accept": "application/vnd.github.v3+json"
                },
                body: JSON.stringify({
                    message: novaClasse === "esconde" ? "🚫 Alerta ocultado via Admin" : "🚨 Alerta atualizado via Admin",
                    content: btoa(unescape(encodeURIComponent(conteudoModificado))),
                    sha: fileData.sha
                })
            });

            if (!updateResponse.ok) throw new Error("Falha ao salvar no GitHub.");

            status.style.color = "green";
            status.innerText = "✅ Alerta atualizado! Aguarde 1 minuto para refletir no site.";
            campoTextoAlerta.value = "";
        } catch (error) {
            status.style.color = "red";
            status.innerText = "❌ Erro: " + error.message;
        } finally {
            btn.disabled = false;
        }
    });
});
