(() => {
  const upload = document.getElementById("singleUpload");
  const canvas = document.getElementById("singleCanvas");
  const ctx = canvas.getContext("2d");
  const shape = document.getElementById("shapeSelect");
  const effect = document.getElementById("effectSelect");
  const effectRange = document.getElementById("effectRange");
  const widthRange = document.getElementById("widthRange");
  const download = document.getElementById("downloadSingle");
  const empty = document.getElementById("singleEmpty");
  const status = document.getElementById("singleStatus");
  let image = null;

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!image) return;
    const scale = Number(widthRange.value) / 100;
    const boxW = canvas.width * scale;
    const boxH = canvas.height * scale;
    const x = (canvas.width - boxW) / 2;
    const y = (canvas.height - boxH) / 2;
    const mode = shape.value;
    ctx.save();
    ctx.beginPath();
    if (mode === "circle") {
      const d = Math.min(boxW, boxH);
      ctx.arc(canvas.width / 2, canvas.height / 2, d / 2, 0, Math.PI * 2);
    } else if (mode === "square") {
      const d = Math.min(boxW, boxH);
      ctx.rect((canvas.width-d)/2, (canvas.height-d)/2, d, d);
    } else {
      ctx.rect(x, y, boxW, boxH);
    }
    ctx.clip();
    const ratio = Math.max(boxW / image.width, boxH / image.height);
    const dw = image.width * ratio, dh = image.height * ratio;
    const dx = (canvas.width - dw) / 2, dy = (canvas.height - dh) / 2;
    const kind = effect.value;
    if (kind === "blur") {
      ctx.filter = `blur(${Number(effectRange.value) / 5}px)`;
      ctx.drawImage(image, dx, dy, dw, dh);
    } else if (kind === "mosaic") {
      const temp = document.createElement("canvas");
      const tctx = temp.getContext("2d");
      const block = Math.max(4, Number(effectRange.value));
      temp.width = Math.max(1, Math.round(dw / block));
      temp.height = Math.max(1, Math.round(dh / block));
      tctx.drawImage(image, 0, 0, temp.width, temp.height);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(temp, dx, dy, dw, dh);
      ctx.imageSmoothingEnabled = true;
    } else {
      ctx.drawImage(image, dx, dy, dw, dh);
    }
    ctx.restore();
    empty.hidden = true;
    download.disabled = false;
    status.textContent = `${image.naturalWidth} × ${image.naturalHeight}px`;
  }

  upload.addEventListener("change", () => {
    const file = upload.files && upload.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { alert("画像ファイルを選択してください。"); return; }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { image = img; draw(); URL.revokeObjectURL(url); };
    img.onerror = () => { alert("画像を読み込めませんでした。"); URL.revokeObjectURL(url); };
    img.src = url;
  });
  [shape, effect, effectRange, widthRange].forEach(el => el.addEventListener("input", draw));
  effectRange.addEventListener("input", () => document.getElementById("effectValue").textContent = effectRange.value);
  widthRange.addEventListener("input", () => document.getElementById("widthValue").textContent = `${widthRange.value}%`);
  download.addEventListener("click", () => {
    if (!image) return;
    const a = document.createElement("a");
    a.download = "picto-edited.png";
    a.href = canvas.toDataURL("image/png");
    a.click();
  });
})();
