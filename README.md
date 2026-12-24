# AI-Based Spam Message Detection System

**[Live Demo](https://spam-detector-pve4.onrender.com)**

A machine learning web app that classifies a text message as **spam** or **not spam (ham)**.
Built with Python, Scikit-learn, NLP (TF-IDF) and a Multinomial Naive Bayes classifier, served with Flask.

## Results (20% hold-out test set)
| Metric | Score |
|---|---|
| Accuracy | 98.16% |
| Precision (spam) | 97.46% |
| Recall (spam) | 87.79% |
| F1 (spam) | 92.37% |

Dataset: UCI SMS Spam Collection (5,572 messages, 5,169 after removing duplicates).

## How it works
Message -> clean text -> TF-IDF vectorizer -> Naive Bayes -> SPAM / HAM + probability

## Project structure
```
spam-detector/
  data/spam.csv            dataset (label, message)
  preprocess.py            text cleaning function (shared by training and app)
  train.py                 trains and saves the model
  app.py                   Flask web app + JSON API
  templates/index.html     web page
  static/style.css         styling
  static/script.js         calls the API and shows the result
  model/                   spam_model.pkl, tfidf.pkl, metrics.json (created by train.py)
  spam_detection_colab.ipynb   step-by-step notebook (run in Google Colab)
  requirements.txt  Procfile
```

## Run locally
```
python -m venv venv
venv\Scripts\activate          # Windows   (Mac/Linux: source venv/bin/activate)
pip install -r requirements.txt
python train.py
python app.py                  # open http://127.0.0.1:5000
```

## API
`POST /api/predict` with `{"message": "You won a free prize!"}` returns
`{"is_spam": true, "label": "SPAM", "spam_probability": 99.9}`

## Deploy (Render, free)
Build command: `pip install -r requirements.txt && python train.py`
Start command: `gunicorn app:app`

## Future improvements
Try SVM / Logistic Regression, use a larger dataset, add a Hindi/Hinglish spam dataset, add unit tests.
