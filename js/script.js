document.addEventListener("DOMContentLoaded", () => {
    // Número oficial do WhatsApp do Sindicato (55 + DDD + Número)
    const NUMERO_WHATSAPP = "5519999999999";

    // ==========================================================================
    // 1. CONTROLE DO PAINEL DE ALERTA (BOTÃO FECHAR)
    // ==========================================================================
    const painelAlerta = document.getElementById("painel-alerta");
    const btnFecharAlerta = document.getElementById("fechar-alerta");

    if (btnFecharAlerta && painelAlerta) {
        btnFecharAlerta.addEventListener("click", () => {
            painelAlerta.style.display = "none";
        });
    }

    // ==========================================================================
    // 2. CONTROLE DO FAQ (ACCORDION - FECHA O ANTERIOR AO ABRIR OUTRO)
    // ==========================================================================
    const perguntasFaq = document.querySelectorAll(".faq-pergunta");

    perguntasFaq.forEach(pergunta => {
        pergunta.addEventListener("click", () => {
            const itemAtivo = document.querySelector(".faq-item.ativo");
            const itemAtual = pergunta.parentElement;

            // Fecha outro item que já esteja aberto
            if (itemAtivo && itemAtivo !== itemAtual) {
                itemAtivo.classList.remove("ativo");
                itemAtivo.querySelector(".faq-resposta").style.maxHeight = null;
            }

            // Abre ou fecha o item clicado
            itemAtual.classList.toggle("ativo");
            const resposta = itemAtual.querySelector(".faq-resposta");

            if (itemAtual.classList.contains("ativo")) {
                resposta.style.maxHeight = resposta.scrollHeight + "px";
            } else {
                resposta.style.maxHeight = null;
            }
        });
    });

    // ==========================================================================
    // 3. FICHA DE SINDICALIZAÇÃO VIA WHATSAPP
    // ==========================================================================
    const formFiliacao = document.getElementById("form-filiacao");

    if (formFiliacao) {
        formFiliacao.addEventListener("submit", (e) => {
            e.preventDefault();

            const nome = document.getElementById("nome").value;
            const matricula = document.getElementById("matricula").value;
            const secretaria = document.getElementById("secretaria").value;
            const whatsapp = document.getElementById("whatsapp").value;

            const texto = `Olá, gostaria de solicitar minha sindicalização!\n\n` +
                          `*Nome:* ${nome}\n` +
                          `*Matrícula:* ${matricula}\n` +
                          `*Secretaria:* ${secretaria}\n` +
                          `*WhatsApp:* ${whatsapp}`;

            window.open(`https://wa.me{NUMERO_WHATSAPP}?text=${encodeURIComponent(texto)}`, "_blank");
            formFiliacao.reset();
        });
    }

    // ==========================================================================
    // 4. CANAL SEGURO DE DENÚNCIAS VIA WHATSAPP
    // ==========================================================================
    const formDenuncia = document.getElementById("form-denuncia");

    if (formDenuncia) {
        formDenuncia.addEventListener("submit", (e) => {
            e.preventDefault();

            const local = document.getElementById("denuncia-local").value;
            const descricao = document.getElementById("denuncia-desc").value;

            const texto = `🚨 *[DENÚNCIA ANÔNIMA - PORTAL]*\n\n` +
                          `*Secretaria/Local:* ${local}\n` +
                          `*Relato:* ${descricao}`;

            window.open(`https://wa.me{NUMERO_WHATSAPP}?text=${encodeURIComponent(texto)}`, "_blank");
            formDenuncia.reset();
        });
    }

    // ==========================================================================
    // 5. MECANISMO DE BUSCA DE NOTÍCIAS (PÁGINA DE BLOG)
    // ==========================================================================
    const inputBusca = document.getElementById("input-busca");

    if (inputBusca) {
        inputBusca.addEventListener("input", (e) => {
            const termo = e.target.value.toLowerCase().trim();
            const artigos = document.querySelectorAll("#grid-artigos .card-noticia");

            artigos.forEach(artigo => {
                const titulo = artigo.querySelector("h3").textContent.toLowerCase();
                const texto = artigo.querySelector("p").textContent.toLowerCase();
                const categoria = artigo.querySelector(".categoria").textContent.toLowerCase();

                if (titulo.includes(termo) || texto.includes(termo) || categoria.includes(termo)) {
                    artigo.style.display = "block";
                } else {
                    artigo.style.display = "none";
                }
            });
        });
    }
});
