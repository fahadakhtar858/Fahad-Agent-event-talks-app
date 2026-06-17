# BigQuery Release Notes App

A clean, modern Flask application that fetches Google Cloud's BigQuery release notes from their official Atom feed, parses them, and displays them in a sleek, dark-themed UI. Users can browse updates and easily share them directly to Twitter/X.

## 🚀 Features
* **Real-time Aggregation:** Dynamically pulls and parses Google's BigQuery Atom RSS feed.
* **Premium Dark Mode UI:** Glassmorphism UI card list, SVG icons, and smooth entrance transitions.
* **Asynchronous Refreshes:** Reload notes without page refreshes, supported by a clean skeleton loader skeleton UI.
* **Direct Twitter/X Share Integration:** In-app compose modal with a live character counter (280 characters limit) and direct Twitter Web Intent launch.

---

## 🛠️ Tech Stack
* **Backend:** Python, Flask, requests, xml.etree.ElementTree
* **Frontend:** Vanilla HTML5, CSS3, JavaScript (ES6+)
* **Styling:** Custom Vanilla CSS variables, animations, and responsive flex/grid layouts.

---

## 📂 Project Structure
```text
bigquery_release_app/
├── app.py                 # Flask server & XML parser
├── requirements.txt       # Python dependencies
├── templates/
│   └── index.html         # Main HTML document
└── static/
    ├── style.css          # Design system & CSS animations
    └── script.js          # Client-side API fetching & Modal handlers
```

---

## ⚙️ Installation & Setup

### 1. Prerequisites
Ensure you have Python 3.8+ installed on your system.

### 2. Install Dependencies
Navigate to the project directory and install the required packages:
```bash
pip install -r requirements.txt
```

### 3. Run the Application
Start the Flask local development server:
```bash
python app.py
```

Open your browser and navigate to **`http://127.0.0.1:5000`**.
