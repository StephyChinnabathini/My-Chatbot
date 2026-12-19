
from flask import Flask, render_template, request, jsonify
from google import genai
from dotenv import load_dotenv
from pathlib import Path
from flask_cors import CORS
import os

app = Flask(__name__)
CORS(app)

# Load API key from .env
BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

API_KEY = os.getenv("GEMINI_API_KEY")

if not API_KEY:
    raise ValueError("Gemini API key not found. Check your .env file.")

client = genai.Client(api_key=API_KEY)

MODEL = "gemini-3.5-flash-lite"


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/chat", methods=["POST"])
def chat():
    try:
        data = request.get_json()
        user_message = data.get("message", "").strip()

        if not user_message:
            return jsonify({"error": "Please enter a message."}), 400

        response = client.models.generate_content(
            model=MODEL,
            contents=user_message,
            config={"max_output_tokens": 500}
        )

        return jsonify({
            "reply": response.text or "No response received."
        })

    except Exception as e:
        print("Error:", e)
        return jsonify({"error": "Something went wrong. Please try again."}), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)
