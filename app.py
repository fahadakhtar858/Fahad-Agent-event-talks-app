import requests
import xml.etree.ElementTree as ET
from flask import Flask, jsonify, render_template

app = Flask(__name__)

FEED_URL = "https://docs.cloud.google.com/feeds/bigquery-release-notes.xml"


def fetch_release_notes():
    """Fetch and parse the BigQuery release notes Atom feed."""
    resp = requests.get(FEED_URL, timeout=15)
    resp.raise_for_status()
    root = ET.fromstring(resp.content)

    # The feed uses the Atom namespace
    ns = {"atom": "http://www.w3.org/2005/Atom"}
    entries = []
    for entry in root.findall("atom:entry", ns):
        title_el = entry.find("atom:title", ns)
        link_el = entry.find("atom:link", ns)
        updated_el = entry.find("atom:updated", ns)
        content_el = entry.find("atom:content", ns)

        entries.append({
            "title": title_el.text.strip() if title_el is not None and title_el.text else "",
            "link": link_el.attrib.get("href", "") if link_el is not None else "",
            "updated": updated_el.text.strip() if updated_el is not None and updated_el.text else "",
            "content": content_el.text.strip() if content_el is not None and content_el.text else "",
        })
    return entries


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/notes")
def api_notes():
    try:
        notes = fetch_release_notes()
        return jsonify({"success": True, "notes": notes})
    except Exception as exc:
        return jsonify({"success": False, "error": str(exc)}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
