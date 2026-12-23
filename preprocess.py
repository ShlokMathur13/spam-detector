"""Text cleaning used by BOTH training (train.py) and the web app (app.py).
Keeping it in one file guarantees the app cleans text exactly like training did."""
import re


def clean_text(text: str) -> str:
    text = str(text).lower()                      # 1. lowercase
    text = re.sub(r"http\S+|www\.\S+", " url ", text)   # 2. links -> the word "url"
    text = re.sub(r"[^a-z0-9\s]", " ", text)      # 3. remove punctuation and symbols
    text = re.sub(r"\s+", " ", text).strip()      # 4. remove extra spaces
    return text
