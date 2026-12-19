
const chatForm = document.getElementById("chatForm");
const userInput = document.getElementById("userInput");
const chatBox = document.getElementById("chatBox");
const sendBtn = document.getElementById("sendBtn");
const clearBtn = document.getElementById("clearBtn");

function addMessage(text, sender) {
    const message = document.createElement("div");

    message.classList.add("message", sender);
    message.textContent = text;

    chatBox.appendChild(message);
    chatBox.scrollTop = chatBox.scrollHeight;

    return message;
}

chatForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const message = userInput.value.trim();

    if (!message) return;

    const welcome = chatBox.querySelector(".welcome");
    if (welcome) welcome.remove();

    addMessage(message, "user");

    userInput.value = "";
    sendBtn.disabled = true;
    sendBtn.textContent = "Thinking...";

    const loadingMessage = addMessage("Thinking...", "bot");

    try {
        const response = await fetch("https://my-chatbot-6h2k.onrender.com/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: message
            })
        });

        const data = await response.json();

        loadingMessage.remove();

        if (!response.ok) {
            addMessage(data.error || "Something went wrong.", "bot error");
        } else {
            addMessage(data.reply, "bot");
        }

    } catch (error) {
        loadingMessage.remove();
        addMessage("Unable to connect. Please try again.", "bot error");
    }

    sendBtn.disabled = false;
    sendBtn.textContent = "Send";
    userInput.focus();
});

clearBtn.addEventListener("click", function() {
    chatBox.innerHTML = `
        <div class="welcome">
            <h2>Hello! 👋</h2>
            <p>I'm your Gemini assistant. Ask me anything!</p>
        </div>
    `;
});
