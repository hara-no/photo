from flask import Flask, render_template

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 30 * 1024 * 1024  # 画像アップロード時の上限（30MB）

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/editor")
def editor():
    return render_template("editor.html")

@app.route("/collage")
def collage():
    return render_template("collage.html")

@app.errorhandler(413)
def too_large(_error):
    return "画像の合計サイズが大きすぎます。30MB以内の画像を選択してください。", 413

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
