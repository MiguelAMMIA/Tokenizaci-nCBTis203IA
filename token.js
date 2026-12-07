// =========================================
// SIMULADOR INTERACTIVO - BIBLIOTECA XÓCHITL
// =========================================

class XochitlTokenizerWeb {
    constructor() {
        // Expresiones multipalabra y variantes culturales (orden: mayor a menor longitud)
        this.culturalTerms = [
            "flor de cempasúchil",
            "flor de cempoalxóchitl",
            "flor de zempasúchil",
            "veladora de vaso",
            "cempoalxóchitl",
            "zempasúchil",
            "pan de muerto",
            "papel picado",
            "agua bendita",
            "cempasúchil",
            "méjico",
            "méxico"
        ].sort((a, b) => b.length - a.length);

        // Construye un patrón regex ordenado por longitud descendente
        const escapedTerms = this.culturalTerms.map((term) =>
            term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        );

        const culturalPattern = escapedTerms.length
            ? `(${escapedTerms.join("|")})`
            : "(?!)";

        // Precedencia: 1) TOKEN_CULTURAL, 2) NUMERO, 3) PALABRA, 4) PUNTUACION
        this.masterRegex = new RegExp(
            `${culturalPattern}|(\\d+(?:[.,]\\d+)?)|([a-zA-ZÁÉÍÓÚÜÑáéíóúüñ'-]+)|([^\\s\\w])`,
            "giu"
        );
    }

    tokenizeWithSpans(text) {
        const results = [];
        this.masterRegex.lastIndex = 0;
        let match;

        while ((match = this.masterRegex.exec(text)) !== null) {
            const token = match[0];
            const start = match.index;
            const end = start + token.length;

            let type = "PALABRA";
            let rule = "Segmentación léxica general";

            if (match[1]) {
                type = "TOKEN_CULTURAL";
                rule = "Diccionario MWE / Variante cultural (prioridad alta)";
            } else if (match[2]) {
                type = "NUMERO";
                rule = "Patrón numérico";
            } else if (match[3]) {
                type = "PALABRA";
                rule = "Palabra con diacríticos o guion interno";
            } else if (match[4]) {
                type = "PUNTUACION";
                rule = "Signo de puntuación";
            }

            results.push({ token, start, end, type, rule });
        }

        return results;
    }

    explainTokens(text) {
        return this.tokenizeWithSpans(text).map((item, index) => ({
            id: index + 1,
            ...item
        }));
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const tokenizer = new XochitlTokenizerWeb();
    const inputText = document.getElementById("input-text");
    const btnTokenize = document.getElementById("btn-tokenize");
    const outputTokens = document.getElementById("output-tokens");
    const demoSection = document.getElementById("demo");

    // Crear barra de ejemplos rápidos y botón limpiar dentro de la demo
    if (demoSection && inputText && btnTokenize && outputTokens) {
        const presets = [
            {
                label: "Ofrenda completa",
                text: "En el altar de Méjico pusimos flor de cempasúchil, pan de muerto, agua bendita, papel picado y una veladora de vaso."
            },
            {
                label: "Variantes ortográficas",
                text: "Comparan cempasúchil, cempoalxóchitl y zempasúchil en 3 altares tradicionales de México."
            }
        ];

        const controlsBar = document.createElement("div");
        controlsBar.style.display = "flex";
        controlsBar.style.flexWrap = "wrap";
        controlsBar.style.gap = "0.5rem";
        controlsBar.style.marginTop = "0.25rem";

        presets.forEach((preset) => {
            const chipBtn = document.createElement("button");
            chipBtn.type = "button";
            chipBtn.textContent = `Ejemplo: ${preset.label}`;
            chipBtn.style.background = "rgba(157, 78, 221, 0.14)";
            chipBtn.style.color = "#e0b3ff";
            chipBtn.style.border = "1px solid rgba(157, 78, 221, 0.5)";
            chipBtn.style.borderRadius = "6px";
            chipBtn.style.padding = "0.35rem 0.75rem";
            chipBtn.style.fontSize = "0.85rem";
            chipBtn.style.cursor = "pointer";

            chipBtn.addEventListener("click", () => {
                inputText.value = preset.text;
                renderTokens(preset.text);
            });

            controlsBar.appendChild(chipBtn);
        });

        const clearBtn = document.createElement("button");
        clearBtn.type = "button";
        clearBtn.textContent = "Limpiar";
        clearBtn.style.background = "rgba(255, 42, 133, 0.12)";
        clearBtn.style.color = "#ff85b8";
        clearBtn.style.border = "1px solid rgba(255, 42, 133, 0.45)";
        clearBtn.style.borderRadius = "6px";
        clearBtn.style.padding = "0.35rem 0.75rem";
        clearBtn.style.fontSize = "0.85rem";
        clearBtn.style.cursor = "pointer";

        clearBtn.addEventListener("click", () => {
            inputText.value = "";
            outputTokens.innerHTML = `<span class="placeholder-text">Escribe o elige un ejemplo y haz clic en "Tokenizar" para ver el resultado...</span>`;
        });

        controlsBar.appendChild(clearBtn);
        btnTokenize.insertAdjacentElement("afterend", controlsBar);

        const typeToBadgeClass = {
            TOKEN_CULTURAL: "tag tag-cultural",
            PALABRA: "tag tag-palabra",
            PUNTUACION: "tag tag-puntuacion",
            NUMERO: "tag tag-numero"
        };

        function renderTokens(rawText) {
            const cleanText = rawText.trim();
            if (!cleanText) {
                outputTokens.innerHTML = `<span class="placeholder-text">Por favor escribe algún texto primero.</span>`;
                return;
            }

            const explained = tokenizer.explainTokens(cleanText);
            const culturalCount = explained.filter((t) => t.type === "TOKEN_CULTURAL").length;

            const summary = document.createElement("div");
            summary.style.width = "100%";
            summary.style.marginBottom = "0.5rem";
            summary.style.fontSize = "0.9rem";
            summary.style.color = "#9aa5c4";
            summary.innerHTML = `Total de tokens: <strong style="color:#00f0ff">${explained.length}</strong> · Tokens culturales preservados: <strong style="color:#ffb703">${culturalCount}</strong>`;

            outputTokens.innerHTML = "";
            outputTokens.appendChild(summary);

            explained.forEach((item) => {
                const badge = document.createElement("span");
                badge.className = typeToBadgeClass[item.type] || "tag tag-palabra";
                badge.textContent = item.token;
                badge.title = `Tipo: ${item.type} | Rango: [${item.start}, ${item.end}] | ${item.rule}`;
                outputTokens.appendChild(badge);
            });
        }

        btnTokenize.addEventListener("click", () => {
            renderTokens(inputText.value);
        });

        // Permite ejecutar con Ctrl + Enter dentro del textarea
        inputText.addEventListener("keydown", (e) => {
            if (e.ctrlKey && e.key === "Enter") {
                renderTokens(inputText.value);
            }
        });
    }

    // Resaltar enlace activo de navegación según el scroll
    const sections = document.querySelectorAll("main section[id]");
    const navLinks = document.querySelectorAll("nav a[href^='#']");

    if (sections.length && navLinks.length) {
        const updateActiveNav = () => {
            let currentId = "";
            sections.forEach((sec) => {
                const top = sec.getBoundingClientRect().top;
                if (top <= 160) {
                    currentId = sec.getAttribute("id");
                }
            });

            navLinks.forEach((link) => {
                const href = link.getAttribute("href").slice(1);
                if (href === currentId) {
                    link.style.color = "#00f0ff";
                    link.style.background = "rgba(0, 240, 255, 0.12)";
                } else {
                    link.style.color = "";
                    link.style.background = "";
                }
            });
        };

        window.addEventListener("scroll", updateActiveNav, { passive: true });
        updateActiveNav();
    }
});