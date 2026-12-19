const API_URL =
    "https://generativelanguage.googleapis.com/v1beta/interactions";

const MODEL = "gemini-3.8-flash";

const apiKeyInput = document.getElementById("apiKey");
const connectBtn = document.getElementById("connectBtn");
const statusText = document.getElementById("status");

const chatBox = document.getElementById("chatBox");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");
const clearBtn = document.getElementById("clearBtn");

let apiKey = sessionStorage.getItem("nova_key") || "";
let previousInteractionId = null;
let isLoading = false;

// CONNECT API KEY

if (apiKey) {
    statusText.textContent = "✓ Key loaded";
}

connectBtn.addEventListener("click", function () {

    const key = apiKeyInput.value.trim();

    if (!key) {
        statusText.textContent = "Enter your API key";
        return;
    }

    apiKey = key;
    sessionStorage.setItem("nova_key", key);

    apiKeyInput.value = "";
    statusText.textContent = "✓ Connected";

});

// ADD MESSAGE

function addMessage(message, type) {

    const welcome = document.getElementById("welcome");

    if (welcome) welcome.remove();

    const row = document.createElement("div");
    row.className = "message-row " +
        (type === "user" ? "user-row" : "bot-row");

    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.textContent = type === "user" ? "👤" : "🤖";

    const content = document.createElement("div");
    content.className = "message";
    content.textContent = message;

    row.appendChild(avatar);
    row.appendChild(content);

    chatBox.appendChild(row);
    chatBox.scrollTop = chatBox.scrollHeight;

}

// TYPING INDICATOR

function showTyping() {

    const typing = document.createElement("div");

    typing.id = "typing";
    typing.style.color = "#a78bfa";
    typing.style.fontSize = "13px";
    typing.textContent = "Nova is thinking...";

    chatBox.appendChild(typing);
    chatBox.scrollTop = chatBox.scrollHeight;

}

// GEMINI API CALL

async function getGeminiResponse(message) {

    const body = {
        model: MODEL,
        input: message,
        system_instruction:
            "You are Nova, a friendly and intelligent AI assistant. " +
            "Answer questions accurately and clearly. " +
            "Explain difficult concepts in simple English when useful. " +
            "Give examples for programming and educational questions. " +
            "Maintain the conversation naturally."
    };

    if (previousInteractionId) {
        body.previous_interaction_id = previousInteractionId;
    }

    const response = await fetch(API_URL, {

        method: "POST",

        headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey
        },

        body: JSON.stringify(body)

    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.error?.message || "Gemini API request failed."
        );
    }

    previousInteractionId = data.id || null;

    let answer = "";

    if (data.output_text) {
        answer = data.output_text;
    } else if (Array.isArray(data.steps)) {

        answer = data.steps
            .filter(step => step.type === "model_output")
            .flatMap(step => step.content || [])
            .filter(item => item.type === "text")
            .map(item => item.text)
            .join("\n");

    }

    if (!answer) {
        throw new Error("No text response received from Gemini.");
    }

    return answer;

}

// SEND MESSAGE

async function sendMessage() {

    const message = userInput.value.trim();

    if (!message || isLoading) return;

    if (!apiKey) {
        statusText.textContent = "Please connect your API key first.";
        apiKeyInput.focus();
        return;
    }

    addMessage(message, "user");

    userInput.value = "";

    isLoading = true;
    sendBtn.disabled = true;

    showTyping();

    try {

        const answer = await getGeminiResponse(message);

        document.getElementById("typing")?.remove();

        addMessage(answer, "bot");

    } catch (error) {

        document.getElementById("typing")?.remove();

        addMessage("Error: " + error.message, "bot");

    } finally {

        isLoading = false;
        sendBtn.disabled = false;
        userInput.focus();

    }

}

// QUICK SUGGESTIONS

document.querySelectorAll(".suggestions button").forEach(button => {

    button.addEventListener("click", function () {
        userInput.value = button.dataset.prompt;
        sendMessage();
    });

});

// ENTER KEY

userInput.addEventListener("keydown", function (event) {

    if (event.key === "Enter") {
        sendMessage();
    }

});

sendBtn.addEventListener("click", sendMessage);

// CLEAR CHAT

clearBtn.addEventListener("click", function () {

    chatBox.innerHTML = "";
    previousInteractionId = null;

    const welcome = document.createElement("div");

    welcome.className = "welcome";
    welcome.id = "welcome";

    welcome.innerHTML = `
        <div class="welcome-icon">🤖</div>
        <h1>New conversation!</h1>
        <p>What would you like to ask Nova?</p>
    `;

    chatBox.appendChild(welcome);

});
