"""Trains the spam classifier and saves it in the model/ folder.
Run:  python train.py
"""
import json
import joblib
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.metrics import (accuracy_score, precision_score, recall_score,
                             f1_score, confusion_matrix, classification_report)

from preprocess import clean_text

# 1. Load dataset (columns: label, message)
df = pd.read_csv("data/spam.csv")
df["label"] = df["label"].map({"ham": 0, "spam": 1})
df = df.dropna().drop_duplicates()
print("Total messages:", len(df))
print(df["label"].value_counts().rename({0: "ham", 1: "spam"}))

# 2. Clean text
df["clean"] = df["message"].apply(clean_text)

# 3. Train / test split (80% / 20%). stratify keeps the spam ratio same in both parts
X_train, X_test, y_train, y_test = train_test_split(
    df["clean"], df["label"], test_size=0.2, random_state=42, stratify=df["label"])

# 4. TF-IDF: text -> numbers. fit ONLY on training data (avoids data leakage)
tfidf = TfidfVectorizer(stop_words="english", ngram_range=(1, 2), min_df=2)
X_train_vec = tfidf.fit_transform(X_train)
X_test_vec = tfidf.transform(X_test)

# 5. Train Multinomial Naive Bayes
model = MultinomialNB(alpha=0.1)
model.fit(X_train_vec, y_train)

# 6. Evaluate
pred = model.predict(X_test_vec)
metrics = {
    "accuracy": round(accuracy_score(y_test, pred), 4),
    "precision": round(precision_score(y_test, pred), 4),
    "recall": round(recall_score(y_test, pred), 4),
    "f1": round(f1_score(y_test, pred), 4),
}
print("\nMetrics:", metrics)
print("\n", classification_report(y_test, pred, target_names=["ham", "spam"]))
cm = confusion_matrix(y_test, pred)
print("Confusion matrix [[TN FP] [FN TP]]:\n", cm)

# 7. Save model, vectorizer, metrics and confusion-matrix picture
joblib.dump(model, "model/spam_model.pkl")
joblib.dump(tfidf, "model/tfidf.pkl")
with open("model/metrics.json", "w") as f:
    json.dump(metrics, f, indent=2)

fig, ax = plt.subplots(figsize=(4, 3.5))
ax.imshow(cm, cmap="Blues")
ax.set_xticks([0, 1]); ax.set_xticklabels(["ham", "spam"])
ax.set_yticks([0, 1]); ax.set_yticklabels(["ham", "spam"])
ax.set_xlabel("Predicted"); ax.set_ylabel("Actual"); ax.set_title("Confusion Matrix")
for i in range(2):
    for j in range(2):
        ax.text(j, i, cm[i, j], ha="center", va="center",
                color="white" if cm[i, j] > cm.max() / 2 else "black")
plt.tight_layout()
plt.savefig("model/confusion_matrix.png", dpi=150)
print("\nSaved: model/spam_model.pkl, model/tfidf.pkl, model/metrics.json")
