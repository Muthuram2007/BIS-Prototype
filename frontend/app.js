const API_URL = "http://localhost:5000";

(function () {
   

    const chatInner = document.getElementById("chatInner");
    const chatScroll = document.getElementById("chatScroll");
    const hero = document.getElementById("hero");
    const input = document.getElementById("input");
    const sendBtn = document.getElementById("sendBtn");
    const micBtn = document.getElementById("micBtn");
    const uploadBtn = document.getElementById("uploadBtn");
    const fileInput = document.getElementById("fileInput");
    const catTag = document.getElementById("cat-tag");
    const history = document.getElementById("history");


    // =========================================================
    // SELECTED FILE
    // =========================================================

    let selectedFile = null;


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


    // =========================================================
    // LANGUAGE FUNCTION
    // =========================================================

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

                if (catTag) {

                    catTag.textContent =
                        li.getAttribute("data-cat");

                }


                const panel =
                    document.getElementById("standardsPanel");

                const category =
                    li.getAttribute("data-cat");

                if (!panel) {

                    return;

                }


                // ===============================
                // STANDARDS
                // ===============================

                if (category === "Standards") {

                    panel.style.display = "block";

                    panel.innerHTML =
                        "<p>Loading BIS Standards...</p>";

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
                                            padding:12px;
                                            margin:8px 0;
                                            border:1px solid #ddd;
                                            border-radius:8px;
                                        ">

                                            <strong>
                                                ${standard.name}
                                            </strong>

                                            <br>

                                            ${standard.title}

                                        </div>
                                    `;

                                }).join("")}
                            `;

                        })

                        .catch(function () {

                            panel.innerHTML =
                                "<p>Unable to load BIS Standards.</p>";

                        });

                }


                // ===============================
                // CERTIFICATION
                // ===============================

                if (category === "Certification") {

                    panel.style.display = "block";

                    panel.innerHTML =
                        "<p>Loading BIS Certifications...</p>";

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
                                            padding:12px;
                                            margin:8px 0;
                                            border:1px solid #ddd;
                                            border-radius:8px;
                                        ">

                                            <strong>
                                                ${certification.name}
                                            </strong>

                                            <br>

                                            ${certification.description}

                                        </div>
                                    `;

                                }).join("")}
                            `;

                        })

                        .catch(function () {

                            panel.innerHTML =
                                "<p>Unable to load BIS Certifications.</p>";

                        });

                }


                // ===============================
                // HALLMARKING
                // ===============================

                if (category === "Hallmarking") {

                    panel.style.display = "block";

                    panel.innerHTML =
                        "<p>Loading Hallmarking information...</p>";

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
                                            padding:12px;
                                            margin:8px 0;
                                            border:1px solid #ddd;
                                            border-radius:8px;
                                        ">

                                            <strong>
                                                ${item.name}
                                            </strong>

                                            <br>

                                            ${item.description}

                                        </div>
                                    `;

                                }).join("")}
                            `;

                        })

                        .catch(function () {

                            panel.innerHTML =
                                "<p>Unable to load Hallmarking information.</p>";

                        });

                }


                // ===============================
                // TESTING
                // ===============================

                if (category === "Testing") {

                    panel.style.display = "block";

                    panel.innerHTML =
                        "<p>Loading testing requirements...</p>";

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
                                            padding:12px;
                                            margin:8px 0;
                                            border:1px solid #ddd;
                                            border-radius:8px;
                                        ">

                                            <strong>
                                                ${item.product}
                                            </strong>

                                            <br>

                                            ${item.requirement}

                                        </div>
                                    `;

                                }).join("")}
                            `;

                        })

                        .catch(function () {

                            panel.innerHTML =
                                "<p>Unable to load testing requirements.</p>";

                        });

                }


                // ===============================
                // LABORATORIES
                // ===============================

                if (category === "Laboratories") {

                    panel.style.display = "block";

                    panel.innerHTML =
                        "<p>Loading laboratories...</p>";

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
                                            padding:12px;
                                            margin:8px 0;
                                            border:1px solid #ddd;
                                            border-radius:8px;
                                        ">

                                            <strong>
                                                ${lab.name}
                                            </strong>

                                            <br>

                                            Location: ${lab.location}

                                            <br>

                                            Services: ${lab.services}

                                        </div>
                                    `;

                                }).join("")}
                            `;

                        })

                        .catch(function () {

                            panel.innerHTML =
                                "<p>Unable to load laboratories.</p>";

                        });

                }

            });

        });


    // =========================================================
    // CHAT FUNCTIONS
    // =========================================================

    function scrollDown() {

        requestAnimationFrame(function () {

            chatScroll.scrollTop =
                chatScroll.scrollHeight;

        });

    }


    function addUserMessage(text) {

        if (hero) {

            hero.style.display = "none";

        }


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
                ${match.html}
            </div>
        `;


        if (
            match.stamps &&
            match.stamps.length
        ) {

            bodyHtml += `
                <div class="stamp-row">

                    ${match.stamps.map(function (stamp) {

                        return `
                            <div class="stamp">

                                <div class="stamp-hex"></div>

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

                    }).join("")}

                </div>
            `;

        }


        if (match.officialSource) {

            bodyHtml += `
                <div class="official-source">

                    <div class="proof-text">
                        Need more proof?
                    </div>

                    <a
                        href="${match.officialSource}"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="official-source-btn">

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
    // FILE SELECTION
    // =========================================================

    if (uploadBtn && fileInput) {

       uploadBtn.addEventListener(
    "click",
    function (event) {

        event.preventDefault();

        fileInput.click();

    }
);


        fileInput.addEventListener(
            "change",
            function () {

                const file =
                    fileInput.files[0];

                if (!file) {

                    return;

                }


                // PDF only

                if (
                    file.type !==
                    "application/pdf"
                ) {

                    alert(
                        "Please select a PDF file."
                    );

                    fileInput.value = "";

                    selectedFile = null;

                    return;

                }


                // Save selected file

                selectedFile = file;


                // Show file name inside input

                input.value =
                    `📄 ${file.name}`;


                input.dispatchEvent(
                    new Event("input")
                );


                input.focus();

            }
        );

    }


    // =========================================================
    // UPLOAD DOCUMENT
    // =========================================================

    function uploadDocument() {

        if (!selectedFile) {

            return;

        }


        const fileToUpload =
            selectedFile;


        // Clear input immediately

        input.value = "";

        input.style.height = "auto";


        // Show user message

        addUserMessage(
            `📄Uploaded Document: ${fileToUpload.name}`
        );


        addTyping();


        const formData =
            new FormData();


        // IMPORTANT:
        // Backend expects "document"

        formData.append(
            "document",
            fileToUpload
        );


        fetch(
            `${API_URL}/api/upload-document`,
            {
                method: "POST",
                body: formData
            }
        )

        .then(function (response) {

            return response.json();

        })

        .then(function (data) {

            removeTyping();


            if (data.error) {

                addAiMessage({

                    html:
                        data.error

                });

                return;

            }


            addAiMessage({

                html:
                    data.message ||
                    "Document uploaded successfully. You can now ask questions about this document."

            });


            // Reset selected file after success

            selectedFile = null;

            fileInput.value = "";

        })

        .catch(function (error) {

            removeTyping();

            console.error(
                "Upload error:",
                error
            );

            addAiMessage({

                html:
                    "Unable to upload the document. Please try again."

            });

        });

    }


    // =========================================================
    // VOICE INPUT
    // =========================================================

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    let voiceStatus;


    if (micBtn) {

        voiceStatus =
            document.createElement("div");

        voiceStatus.className =
            "voice-status";

        voiceStatus.textContent =
            "🎤 Click the microphone to speak";


        micBtn.parentElement.parentElement.insertBefore(
            voiceStatus,
            micBtn.parentElement
        );

    }


    if (SpeechRecognition && micBtn) {

        const recognition =
            new SpeechRecognition();

        recognition.continuous = false;

        recognition.interimResults = true;

        recognition.lang = "en-IN";


        let isListening = false;

        let finalTranscript = "";


        micBtn.addEventListener(
            "click",
            function () {

                if (isListening) {

                    recognition.stop();

                    return;

                }


                try {

                    recognition.start();

                } catch (error) {

                    console.error(
                        "Could not start voice recognition:",
                        error
                    );

                }

            }
        );


        recognition.addEventListener(
            "start",
            function () {

                isListening = true;

                finalTranscript = "";

                micBtn.classList.add(
                    "listening"
                );

                voiceStatus.textContent =
                    "🔴 Listening... Speak now";

                input.focus();

            }
        );


        recognition.addEventListener(
            "result",
            function (event) {

                let transcript = "";

                for (
                    let i = event.resultIndex;
                    i < event.results.length;
                    i++
                ) {

                    transcript +=
                        event.results[i][0].transcript;

                }


                input.value =
                    transcript;

                input.dispatchEvent(
                    new Event("input")
                );


                if (
                    event.results[
                        event.results.length - 1
                    ].isFinal
                ) {

                    finalTranscript =
                        transcript.trim();

                }


                voiceStatus.textContent =
                    "📝 Listening...";

            }
        );


        recognition.addEventListener(
            "speechend",
            function () {

                recognition.stop();

            }
        );


        recognition.addEventListener(
            "end",
            function () {

                isListening = false;

                micBtn.classList.remove(
                    "listening"
                );


                const spokenText =
                    (
                        finalTranscript ||
                        input.value
                    ).trim();


                if (spokenText) {

                    input.value =
                        spokenText;

                    input.dispatchEvent(
                        new Event("input")
                    );

                    voiceStatus.textContent =
                        "✓ Voice captured. Press Send when ready.";

                } else {

                    voiceStatus.textContent =
                        "🎤 Click the microphone to speak";

                }

            }
        );


        recognition.addEventListener(
            "error",
            function (event) {

                console.error(
                    "Voice recognition error:",
                    event.error
                );

                isListening = false;

                micBtn.classList.remove(
                    "listening"
                );


                if (
                    event.error === "no-speech"
                ) {

                    voiceStatus.textContent =
                        "⚠️ No speech detected. Please try again.";

                } else if (
                    event.error === "not-allowed"
                ) {

                    voiceStatus.textContent =
                        "⚠️ Microphone permission was denied.";

                } else {

                    voiceStatus.textContent =
                        "⚠️ Voice input error. Please try again.";

                }

            }
        );

    }


    // =========================================================
    // SEND QUESTION
    // =========================================================

    function handleSend(text) {

        text = (text || "").trim();


        if (!text) {

            return;

        }


        addUserMessage(text);


        if (history) {

            const historyItem =
                document.createElement("div");

            historyItem.className =
                "history-item";

            historyItem.textContent =
                text;

            history.prepend(
                historyItem
            );

        }


        input.value = "";

        input.style.height = "auto";


        addTyping();


        fetch(`${API_URL}/api/questions`, {

            method: "POST",

            headers: {

                "Content-Type":
                    "application/json"

            },

            body: JSON.stringify({

                question: text

            })

        })

        .then(function (response) {

            return response.json();

        })

        .then(function (data) {

            removeTyping();


            if (data.error) {

                addAiMessage({

                    html:
                        data.error

                });

                return;

            }


            const match = {

                html: (data.answer || "")

                    .replace(
                        /\*\*(.*?)\*\*/g,
                        "<strong>$1</strong>"
                    )

                    .replace(
                        /\n/g,
                        "<br>"
                    )

                    .replace(
                        /\*/g,
                        ""
                    )

            };


            const answerNotFound =
                data.answer ===
                "I couldn't find this information in the available BIS documents.";


            // =================================================
            // BIS CERTIFICATION FALLBACK
            // =================================================

            const isCertificationQuestion =
                /how.*apply.*bis.*certif|how.*get.*bis.*certif|bis.*certif.*process|bis.*certif.*apply|apply.*bis.*licen/i
                .test(text);


            if (
                answerNotFound &&
                isCertificationQuestion
            ) {

                match.html = `
                    <strong>BIS certification process:</strong>

                    <ol>
                        <li>Identify the Indian Standard applicable to your product.</li>
                        <li>Check whether your product requires BIS certification.</li>
                        <li>Ensure the product meets the applicable standard requirements.</li>
                        <li>Submit the application through the applicable BIS certification process.</li>
                        <li>Complete the required product testing and assessment.</li>
                        <li>Receive the BIS licence after successful evaluation.</li>
                    </ol>

                    For complete and current requirements, refer to the official BIS website.
                `;

                match.officialSource =
                    "https://www.bis.gov.in/apply-for-a-license/?lang=en";

            }


            // =================================================
            // ADD SOURCE INFORMATION
            // =================================================

            if (
                data.sources &&
                data.sources.length > 0 &&
                !answerNotFound
            ) {

                match.stamps = [
                    {

                        std:
                            data.sources[0].standard_number,

                        meta:
                            `${data.sources[0].title} · Page ${data.sources[0].page_number}`

                    }
                ];

            }


            addAiMessage(match);

        })

        .catch(function (error) {

            removeTyping();

            console.error(
                "Backend error:",
                error
            );

            addAiMessage({

                html:
                    "Unable to connect to the BIS server. Please try again."

            });

        });

    }


    // =========================================================
    // SEND BUTTON
    // =========================================================

sendBtn.addEventListener(
    "click",
    function (event) {

        event.preventDefault();

        if (selectedFile) {

            uploadDocument();
            return;

        }

        handleSend(input.value);

    }
);
    // =========================================================
    // ENTER KEY
    // =========================================================

    input.addEventListener(
        "keydown",
        function (event) {

            if (
                event.key === "Enter" &&
                !event.shiftKey
            ) {

                event.preventDefault();


                // Upload selected file

                if (selectedFile) {

                    uploadDocument();

                    return;

                }


                // Send question

                handleSend(
                    input.value
                );

            }

        }
    );


    // =========================================================
    // AUTO RESIZE
    // =========================================================

    input.addEventListener(
        "input",
        function () {

            input.style.height =
                "auto";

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
            // =========================================================
    // PREVENT ANY FORM FROM REFRESHING THE PAGE
    // =========================================================

    document.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();

            console.log(
                "Form submission prevented"
            );

        }
    );




})();