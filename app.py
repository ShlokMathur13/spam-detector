"""Flask web app. Run:  python app.py   then open http://127.0.0.1:5000"""
import json
import os
import joblib
from flask import Flask, render_template, request, jsonify

from preprocess import clean_text

app = Flask(__name__)

# Load the trained files once when the server starts
BASE = os.path.dirname(os.path.abspath(__file__))
model = joblib.load(os.path.join(BASE, "model", "spam_model.pkl"))
tfidf = joblib.load(os.path.join(BASE, "model", "tfidf.pkl"))
try:
    with open(os.path.join(BASE, "model", "metrics.json")) as f:
        METRICS = json.load(f)
except FileNotFoundError:
    METRICS = {}


def predict_message(text: str) -> dict:
    vec = tfidf.transform([clean_text(text)])          # same steps as training
    spam_prob = float(model.predict_proba(vec)[0][1])  # probability of spam
    is_spam = spam_prob >= 0.5
    return {
        "label": "SPAM" if is_spam else "NOT SPAM (ham)",
        "is_spam": is_spam,
        "spam_probability": round(spam_prob * 100, 2),
    }


@app.route("/")
def home():
    return render_template("index.html", metrics=METRICS)


@app.route("/api/predict", methods=["POST"])
def api_predict():
    data = request.get_json(silent=True) or {}
    text = (data.get("message") or "").strip()
    if not text:
        return jsonify({"error": "Please enter a message."}), 400
    if len(text) > 2000:
        return jsonify({"error": "Message is too long (max 2000 characters)."}), 400
    return jsonify(predict_message(text))


@app.route("/health")
def health():
    return {"status": "ok"}


if __name__ == "__main__":
    app.run(debug=True)
