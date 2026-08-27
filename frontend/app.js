const API_URL = "/server/bis-backend/execute";
(function () {

    const chatInner = document.getElementById("chatInner");
    const chatScroll = document.getElementById("chatScroll");
    const hero = document.getElementById("hero");
    const input = document.getElementById("input");
    const sendBtn = document.getElementById("sendBtn");
    const catTag = document.getElementById("cat-tag");
    const history = document.getElementById("history");


    // =========================================================
    // LANGUAGE
    // =========================================================

    const i18n = {

        en: {

            tagline: "Source-backed BIS answers",
            "nav-label": "Knowledge base",

            "nav-standards": "Standards",
            "nav-cert": "Certification",
            "nav-hallmark": "Hallmarking",
            "nav-testing": "Testing requirements",
            "nav-labs": "Laboratories",
            "nav-recent": "Recent",

            "lang-title": "Language",

            "top-title": "Manakai — BIS Knowledge Assistant",

            grounded:
                "Answers grounded in cited BIS documents",

            "hero-eyebrow":
                "BUREAU OF INDIAN STANDARDS · MANAKAI AI ASSISTANT",

            "hero-h1":
                "Ask a question. Get the clause it came from.",

            "hero-p":
                "Manakai searches authorized BIS documents and answers only from the information it finds — with the exact document, page and clause attached.",

            chip1:
                "Which standard applies to pressure cookers?",

            chip2:
                "How do I get BIS certification?",

            chip3:
                "What does gold hallmarking mean?",

            chip4:
                "Find a lab in Chennai",

            placeholder:
                "Ask about a standard, certification or clause…",

            foot:
                "Manakai prototype interface · answers are illustrative, not official BIS guidance"
        },


        hi: {

            tagline: "स्रोत-आधारित BIS उत्तर",

            "nav-label": "ज्ञान आधार",

            "nav-standards": "मानक",
            "nav-cert": "प्रमाणन",
            "nav-hallmark": "हॉलमार्किंग",
            "nav-testing": "परीक्षण आवश्यकताएँ",
            "nav-labs": "प्रयोगशालाएँ",
            "nav-recent": "हाल ही में",

            "lang-title": "भाषा",

            "top-title":
                "Manakai — BIS ज्ञान सहायक",

            grounded:
                "उत्तर उद्धृत BIS दस्तावेज़ों पर आधारित",

            "hero-eyebrow":
                "भारतीय मानक ब्यूरो · MANAKAI AI सहायक",

            "hero-h1":
                "प्रश्न पूछें। सटीक धारा पाएं।",

            "hero-p":
                "Manakai अधिकृत BIS दस्तावेज़ों में खोज करता है और केवल उपलब्ध जानकारी के आधार पर उत्तर देता है — दस्तावेज़, पृष्ठ और धारा सहित।",

            chip1:
                "प्रेशर कुकर पर कौन सा मानक लागू होता है?",

            chip2:
                "BIS प्रमाणन कैसे प्राप्त करें?",

            chip3:
                "सोने की हॉलमार्किंग का क्या अर्थ है?",

            chip4:
                "चेन्नई में लैब खोजें",

            placeholder:
                "किसी मानक, प्रमाणन या धारा के बारे में पूछें…",

            foot:
                "Manakai प्रोटोटाइप इंटरफ़ेस · उत्तर उदाहरणात्मक हैं, आधिकारिक BIS मार्गदर्शन नहीं"
        },


        ta: {

            tagline:
                "ஆதார அடிப்படையிலான BIS பதில்கள்",

            "nav-label":
                "அறிவுத் தளம்",

            "nav-standards":
                "தரநிலைகள்",

            "nav-cert":
                "சான்றிதழ்",

            "nav-hallmark":
                "ஹால்மார்க்கிங்",

            "nav-testing":
                "சோதனை தேவைகள்",

            "nav-labs":
                "ஆய்வகங்கள்",

            "nav-recent":
                "சமீபத்தியவை",

            "lang-title":
                "மொழி",

            "top-title":
                "Manakai — BIS அறிவு உதவியாளர்",

            grounded:
                "பதில்கள் மேற்கோள் BIS ஆவணங்களில் அடிப்படையாக கொண்டவை",

            "hero-eyebrow":
                "இந்திய தரநிலைகள் பணியகம் · MANAKAI AI உதவியாளர்",

            "hero-h1":
                "கேள்வி கேளுங்கள். துல்லியமான உட்பிரிவைப் பெறுங்கள்.",

            "hero-p":
                "Manakai அதிகாரப்பூர்வமாக பதிவேற்றப்பட்ட BIS ஆவணங்களில் தேடி, கண்டுபிடித்த தகவலின் அடிப்படையில் மட்டுமே பதிலளிக்கிறது — ஆவணம், பக்கம் மற்றும் உட்பிரிவுடன்.",

            chip1:
                "பிரஷர் குக்கருக்கு எந்த தரநிலை பொருந்தும்?",

            chip2:
                "BIS சான்றிதழ் எப்படி பெறுவது?",

            chip3:
                "தங்க ஹால்மார்க் என்றால் என்ன?",

            chip4:
                "சென்னையில் ஆய்வகம் தேடுங்கள்",

            placeholder:
                "தரநிலை, சான்றிதழ் அல்லது உட்பிரிவு பற்றி கேளுங்கள்…",

            foot:
                "Manakai முன்மாதிரி இடைமுகம் · பதில்கள் விளக்கமானவை, அதிகாரப்பூர்வ BIS வழிகாட்டுதல் அல்ல"
        }

    };


    function applyLang(lang) {

        document.body.setAttribute("data-lang", lang);

        document
            .querySelectorAll("[data-i18n]")
            .forEach(function (el) {

                const key = el.getAttribute("data-i18n");

                if (i18n[lang][key]) {

                    el.textContent = i18n[lang][key];

                }

            });


        const placeholder =
            document.querySelector("[data-i18n-ph]");

        if (placeholder) {

            placeholder.setAttribute(
                "placeholder",
                i18n[lang].placeholder
            );

        }


        document
            .querySelectorAll(".lang-pill")
            .forEach(function (pill) {

                pill.classList.toggle(
                    "active",
                    pill.getAttribute("data-lang") === lang
                );

            });

    }


    document
        .querySelectorAll(".lang-pill")
        .forEach(function (pill) {

            pill.addEventListener("click", function () {

                applyLang(
                    pill.getAttribute("data-lang")
                );

            });

        });


    // =========================================================
    // CATEGORY NAVIGATION
    // =========================================================
document
    .querySelectorAll(".nav li")
    .forEach(function (li) {

        li.addEventListener("click", function () {

            document
                .querySelectorAll(".nav li")
                .forEach(function (item) {
                    item.classList.remove("active");
                });

            li.classList.add("active");

            catTag.textContent =
                li.getAttribute("data-cat");

            if (li.getAttribute("data-cat") === "Standards") {

    const panel =
        document.getElementById("standardsPanel");

    panel.style.display = "block";

    panel.innerHTML = "<p>Loading BIS Standards...</p>";

    fetch(`${API_URL}/api/standards`)
        .then(function (response) {
            return response.json();
        })
        .then(function (data) {

            panel.innerHTML = `
                <h2>BIS Standards</h2>

                ${data.map(function (standard) {

                    return `
                        <div style="
                            padding: 12px;
                            margin: 8px 0;
                            border: 1px solid #ddd;
                            border-radius: 8px;
                        ">
                            <strong>${standard.name}</strong>
                            <br>
                            ${standard.title}
                        </div>
                    `;

                }).join("")}
            `;

        })
        .catch(function (error) {

            console.error("Standards API error:", error);

            panel.innerHTML =
                "<p>Unable to load BIS Standards.</p>";

        });
}
if (li.getAttribute("data-cat") === "Certification") {

    const panel =
        document.getElementById("standardsPanel");

    panel.style.display = "block";

    panel.innerHTML = "<p>Loading BIS Certifications...</p>";

    fetch(`${API_URL}/api/certifications`)
        .then(function (response) {
            return response.json();
        })
        .then(function (data) {

            panel.innerHTML = `
                <h2>BIS Certifications</h2>

                ${data.map(function (certification) {

                    return `
                        <div style="
                            padding: 12px;
                            margin: 8px 0;
                            border: 1px solid #ddd;
                            border-radius: 8px;
                        ">
                            <strong>${certification.name}</strong>
                            <br>
                            ${certification.description}
                        </div>
                    `;

                }).join("")}
            `;

        })
        .catch(function (error) {

            console.error("Certification API error:", error);

            panel.innerHTML =
                "<p>Unable to load BIS Certifications.</p>";

        });
}
if (li.getAttribute("data-cat") === "Hallmarking") {

    const panel =
        document.getElementById("standardsPanel");

    panel.style.display = "block";

    panel.innerHTML = "<p>Loading Hallmarking information...</p>";

    fetch(`${API_URL}/api/hallmarking`)
        .then(function (response) {
            return response.json();
        })
        .then(function (data) {

            panel.innerHTML = `
                <h2>BIS Hallmarking</h2>

                ${data.map(function (item) {

                    return `
                        <div style="
                            padding: 12px;
                            margin: 8px 0;
                            border: 1px solid #ddd;
                            border-radius: 8px;
                        ">
                            <strong>${item.name}</strong>
                            <br>
                            ${item.description}
                        </div>
                    `;

                }).join("")}
            `;

        })
        .catch(function (error) {

            console.error("Hallmarking API error:", error);

            panel.innerHTML =
                "<p>Unable to load Hallmarking information.</p>";

        });
}
if (li.getAttribute("data-cat") === "Testing") {

    const panel =
        document.getElementById("standardsPanel");

    panel.style.display = "block";

    panel.innerHTML = "<p>Loading testing requirements...</p>";

    fetch(`${API_URL}/api/testing-requirements`)
        .then(function (response) {
            return response.json();
        })
        .then(function (data) {

            panel.innerHTML = `
                <h2>BIS Testing Requirements</h2>

                ${data.map(function (item) {

                    return `
                        <div style="
                            padding: 12px;
                            margin: 8px 0;
                            border: 1px solid #ddd;
                            border-radius: 8px;
                        ">
                            <strong>${item.product}</strong>
                            <br>
                            ${item.requirement}
                        </div>
                    `;

                }).join("")}
            `;

        })
        .catch(function (error) {

            console.error("Testing API error:", error);

            panel.innerHTML =
                "<p>Unable to load testing requirements.</p>";

        });
}
if (li.getAttribute("data-cat") === "Laboratories") {

    const panel =
        document.getElementById("standardsPanel");

    panel.style.display = "block";

    panel.innerHTML = "<p>Loading laboratories...</p>";

    fetch(`${API_URL}/api/laboratories`)
        .then(function (response) {
            return response.json();
        })
        .then(function (data) {

            panel.innerHTML = `
                <h2>BIS Laboratories</h2>

                ${data.map(function (lab) {

                    return `
                        <div style="
                            padding: 12px;
                            margin: 8px 0;
                            border: 1px solid #ddd;
                            border-radius: 8px;
                        ">
                            <strong>${lab.name}</strong>
                            <br>
                            Location: ${lab.location}
                            <br>
                            Services: ${lab.services}
                        </div>
                    `;

                }).join("")}
            `;

        })
        .catch(function (error) {

            console.error("Laboratories API error:", error);

            panel.innerHTML =
                "<p>Unable to load laboratories.</p>";

        });
}
        });

    });

    // =========================================================
    // DEMO KNOWLEDGE BASE
    // =========================================================

    const KB = [

        {

            test: /pressure\s*cooker/i,

            html:
                `<strong>Applicable standard:</strong>
                Domestic pressure cookers fall under IS 2347,
                which sets out material, construction and safety
                requirements.

                <ol>
                    <li>Confirm the product falls within the scope defined in Clause 1.</li>
                    <li>Review material requirements under Clause 5.</li>
                    <li>Plan for the pressure test referenced in Clause 7.3.</li>
                </ol>`,

            stamps: [

                {
                    std: "IS 2347 : 2017",
                    meta:
                        "Domestic Pressure Cookers · Clause 5, 7.3 · p. 12–24"
                }

            ]

        },


        {

            test: /certif/i,

            html:
                `<strong>BIS certification, at a glance:</strong>

                <ol>
                    <li>Identify the Indian Standard that applies to your product.</li>
                    <li>Review the product requirements in that standard.</li>
                    <li>Select the applicable certification scheme.</li>
                    <li>Apply through the relevant BIS process.</li>
                    <li>Complete product testing at a recognised laboratory.</li>
                    <li>Undergo the factory assessment.</li>
                    <li>Receive the licence once BIS evaluation is complete.</li>
                </ol>

                The exact steps and fees vary by scheme.`,

            stamps: [

                {
                    std: "BIS Certification Scheme Guide",
                    meta:
                        "Section 2 · Licensing procedure · p. 4"
                }

            ]

        },


        {

            test: /hallmark/i,

            html:
                `<strong>Hallmarking</strong>
                is BIS's purity certification for gold and silver jewellery.

                A hallmark can contain information such as the
                BIS mark, purity grade, assaying centre information
                and a unique identification number.`,

            stamps: [

                {
                    std: "BIS Hallmarking Guidelines",
                    meta:
                        "Consumer Affairs note · Clause 3.2 · p. 2"
                }

            ]

        },


        {

            test: /lab/i,

            html:
                `<strong>Recognised testing laboratories near Chennai</strong>
                for electrical/electronic products:`,

            lab: [

                {
                    name: "Lab A — Electrical Safety",
                    area: "Chennai · Ambattur"
                },

                {
                    name: "Lab B — EMI/EMC Testing",
                    area: "Chennai · Guindy"
                },

                {
                    name: "Lab C — General Electricals",
                    area: "Chennai · Perungudi"
                }

            ],

            stamps: [

                {
                    std: "BIS Recognised Labs Directory",
                    meta: "Regional listing · Tamil Nadu"
                }

            ]

        },


        {

            test: /what is bis|about bis/i,

            html:
                `BIS is the
                <strong>Bureau of Indian Standards</strong> —
                India's national standards body.

                It develops and publishes Indian Standards
                for products and services and operates
                certification schemes.`,

            stamps: []

        }

    ];


    function findAnswer(question) {

        return KB.find(function (item) {

            return item.test.test(question);

        });

    }


    // =========================================================
    // CHAT
    // =========================================================

    function scrollDown() {

        requestAnimationFrame(function () {

            chatScroll.scrollTop =
                chatScroll.scrollHeight;

        });

    }


    function addUserMessage(text) {

        hero.style.display = "none";


        const msg =
            document.createElement("div");

        msg.className = "msg user";


        msg.innerHTML = `
            <div class="avatar user">
                You
            </div>

            <div class="bubble-wrap">

                <div class="bubble"></div>

            </div>
        `;


        msg.querySelector(".bubble")
            .textContent = text;


        chatInner.appendChild(msg);

        scrollDown();

    }


    function addTyping() {

        const msg =
            document.createElement("div");

        msg.className = "msg ai";

        msg.id = "typingMsg";


        msg.innerHTML = `
            <div class="avatar ai">
                M
            </div>

            <div class="bubble-wrap">

                <div class="bubble">

                    <div class="typing">

                        <span></span>
                        <span></span>
                        <span></span>

                    </div>

                </div>

            </div>
        `;


        chatInner.appendChild(msg);

        scrollDown();

    }


    function removeTyping() {

        const typing =
            document.getElementById("typingMsg");

        if (typing) {

            typing.remove();

        }

    }


    function addAiMessage(match) {

        const msg =
            document.createElement("div");

        msg.className = "msg ai";


        let bodyHtml = `

            <div class="bubble">

                ${
                    match
                        ? match.html
                        : `I couldn't find this in the authorized
                           BIS knowledge sources available to me.
                           Try rephrasing your question.`
                }

            </div>

        `;


        if (match && match.lab) {

            bodyHtml += `

                <div class="lab-card">

                    ${

                        match.lab.map(function (lab) {

                            return `

                                <div class="lab-row">

                                    <span class="lname">
                                        ${lab.name}
                                    </span>

                                    <span class="larea">
                                        ${lab.area}
                                    </span>

                                </div>

                            `;

                        }).join("")

                    }

                </div>

            `;

        }


        if (
            match &&
            match.stamps &&
            match.stamps.length
        ) {

            bodyHtml += `

                <div class="stamp-row">

                    ${

                        match.stamps.map(function (stamp) {

                            return `

                                <div class="stamp">

                                    <div class="stamp-hex">
                                    </div>

                                    <div class="stamp-text">

                                        <div class="std">
                                            ${stamp.std}
                                        </div>

                                        <div class="meta">
                                            ${stamp.meta}
                                        </div>

                                    </div>

                                </div>

                            `;

                        }).join("")

                    }

                </div>

            `;

        } else if (match) {

    bodyHtml += `

        <div class="not-found">
            Not found in available BIS documents
        </div>

    `;

}else {

            bodyHtml += `

                <div class="not-found">
                    Not found in knowledge base — no answer invented
                </div>

            `;

        }     
           // Show official BIS source button
        if (match && match.officialSource) {

            bodyHtml += `

                <div class="official-source">

                    <div class="proof-text">
                        Need more proof?
                    </div>

                    <a
                        href="${match.officialSource}"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="official-source-btn"
                    >
                        View Official BIS Source ↗
                    </a>

                </div>

            `;

        }


        msg.innerHTML = `

            <div class="avatar ai">
                M
            </div>

            <div class="bubble-wrap">

                ${bodyHtml}

            </div>

        `;


        chatInner.appendChild(msg);

        scrollDown();

    }


    // =========================================================
    // SEND MESSAGE
    // =========================================================

    function handleSend(text) {

        text = (text || "").trim();


        if (!text) {

            return;

        }


        addUserMessage(text);


        // Add question to history

        const historyItem =
            document.createElement("div");

        historyItem.className =
            "history-item";

        historyItem.textContent = text;


        history.prepend(historyItem);


        input.value = "";

        input.style.height = "auto";

addTyping();

fetch(`${API_URL}?question=${encodeURIComponent(text)}`)
.then(function (response) {
    return response.json();
})
.then(function (data) {

    removeTyping();

  const match = {

    html: data.answer
        .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
        .replace(/\n/g, "<br>")
        .replace(/^\s*(\d+)\.\s+/gm, "<br>$1. ")

        .replace(/\*/g, "")
        .replace(/\n/g, "<br>")

   const match = {

    html: data.answer
        .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
        .replace(/\*/g, "")

};

const answerNotFound =
    data.answer ===
    "I couldn't find this information in the available BIS documents.";

// Only add source information for a real BIS answer
if (
    data.sources &&
    data.sources.length > 0 &&
    !answerNotFound
) {

    match.stamps = [
        {
            std: data.sources[0].standard_number,

            meta: `${data.sources[0].title} · Page ${data.sources[0].page_number}`
        }
    ];

    // Add official source only for IS 1867 : 2023
    if (data.sources[0].standard_number === "IS 1867 : 2023") {

        match.officialSource =
            "https://standards.bis.gov.in/website/published-standards/department-wise";

    }

}

addAiMessage(match);
})
.catch(function (error) {

    removeTyping();

    console.error("Backend error:", error);

    addAiMessage(null);

});

    }


    sendBtn.addEventListener(
        "click",
        function () {

            handleSend(input.value);

        }
    );


    input.addEventListener(
        "keydown",
        function (event) {

            if (
                event.key === "Enter" &&
                !event.shiftKey
            ) {

                event.preventDefault();

                handleSend(input.value);

            }

        }
    );


    input.addEventListener(
        "input",
        function () {

            input.style.height = "auto";

            input.style.height =
                Math.min(
                    input.scrollHeight,
                    120
                ) + "px";

        }
    );


    // =========================================================
    // SUGGESTED QUESTIONS
    // =========================================================

    document
        .querySelectorAll(".chip")
        .forEach(function (chip) {

            chip.addEventListener(
                "click",
                function () {

                    handleSend(
                        chip.getAttribute("data-q")
                    );

                }
            );

        });


    // =========================================================
    // HISTORY
    // =========================================================

    document
        .querySelectorAll(".history-item")
        .forEach(function (item) {

            item.addEventListener(
                "click",
                function () {

                    handleSend(
                        item.textContent
                    );

                }
            );

        });


})();