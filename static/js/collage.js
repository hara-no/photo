(() => {
  const upload = document.getElementById("collageUpload");
  const canvas = document.getElementById("collageCanvas");
  const ctx = canvas.getContext("2d");
  const layoutSelect = document.getElementById("layoutSelect");
  const gapRange = document.getElementById("gapRange");
  const edgeRange = document.getElementById("edgeRange");
  const shapeAll = document.getElementById("shapeAll");
  const download = document.getElementById("downloadCollage");
  const clear = document.getElementById("clearCollage");
  const empty = document.getElementById("collageEmpty");
  const shapeControls = document.getElementById("shapeControls");
  const items = [];
  const maxItems = 9;

  function addFiles(fileList) {
    const files = Array.from(fileList || []).filter(f => f.type.startsWith("image/"));
    if (items.length + files.length > maxItems) {
      alert(`コラージュに追加できる画像は最大${maxItems}枚です。追加できる枚数分だけ選択してください。`);
    }
    files.slice(0, maxItems - items.length).forEach(file => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { items.push({ image: img, name: file.name, shape: shapeAll.value, url }); update(); };
      img.onerror = () => URL.revokeObjectURL(url);
      img.src = url;
    });
  }

  function buildShapeControls() {
    shapeControls.innerHTML = "";
    if (!items.length) {
      const span = document.createElement("span");
      span.className = "small-help";
      span.textContent = "画像を追加すると、ここで1枚ずつ形を変更できます。";
      shapeControls.appendChild(span);
      return;
    }
    items.forEach((item, index) => {
      const row = document.createElement("label");
      row.className = "shape-row";
      const name = document.createElement("span");
      name.textContent = `画像 ${index + 1}`;
      const select = document.createElement("select");
      [["rectangle","長方形"],["square","正方形"],["circle","円形"]].forEach(([v,t]) => {
        const opt = document.createElement("option"); opt.value = v; opt.textContent = t; select.appendChild(opt);
      });
      select.value = item.shape;
      select.addEventListener("change", () => { item.shape = select.value; draw(); });
      row.append(name, select);
      shapeControls.appendChild(row);
    });
  }

  function gridFor(count) {
    const mode = layoutSelect.value;
    if (mode === "grid2") return { cols: 2, rows: 1 };
    if (mode === "grid3") return { cols: 3, rows: 1 };
    if (mode === "grid4") return { cols: 2, rows: 2 };
    if (mode === "grid6") return { cols: 3, rows: 2 };
    if (mode === "grid9") return { cols: 3, rows: 3 };
    if (count === 1) return { cols: 1, rows: 1 };
    if (count === 2) return { cols: 2, rows: 1 };
    if (count <= 4) return { cols: 2, rows: 2 };
    if (count <= 6) return { cols: 3, rows: 2 };
    return { cols: 3, rows: 3 };
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!items.length) return;
    const { cols, rows } = gridFor(items.length);
    const gap = Number(gapRange.value);
    const cellW = (canvas.width - gap * (cols + 1)) / cols;
    const cellH = (canvas.height - gap * (rows + 1)) / rows;
    const edge = Number(edgeRange.value);
    items.forEach((item, i) => {
      const col = i % cols, row = Math.floor(i / cols);
      const x = gap + col * (cellW + gap);
      const y = gap + row * (cellH + gap);
      const img = item.image;
      let w = cellW, h = cellH;
      if (item.shape === "square") { w = h = Math.min(cellW, cellH); }
      if (item.shape === "circle") { w = h = Math.min(cellW, cellH); }
      const px = x + (cellW - w) / 2, py = y + (cellH - h) / 2;
      ctx.save();
      ctx.beginPath();
      if (item.shape === "circle") ctx.arc(px + w/2, py + h/2, Math.min(w,h)/2, 0, Math.PI*2);
      else ctx.rect(px, py, w, h);
      ctx.clip();
      const scale = Math.max(w / img.width, h / img.height);
      const dw = img.width * scale, dh = img.height * scale;
      const dx = px + (w - dw) / 2, dy = py + (h - dh) / 2;
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();
      if (edge > 0 && i > 0) {
        // 境界付近に半透明のソフトな白い帯を重ね、写真同士のつながりを柔らかく見せる簡易処理
        const fade = Math.min(edge * 2, 60);
        ctx.save();
        const grad = ctx.createLinearGradient(x, y, x + fade, y);
        grad.addColorStop(0, "rgba(255,255,255,0.42)");
        grad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, fade, h);
        ctx.restore();
      }
    });
    empty.hidden = true;
    download.disabled = false;
    clear.disabled = false;
    document.getElementById("imageCount").textContent = items.length;
    document.getElementById("collageStatus").textContent = `${items.length}枚の写真`;
  }

  function update() {
    document.getElementById("imageCount").textContent = items.length;
    document.getElementById("collageStatus").textContent = items.length ? `${items.length}枚の写真` : "画像を追加してください";
    empty.hidden = items.length > 0;
    download.disabled = items.length === 0;
    clear.disabled = items.length === 0;
    buildShapeControls();
    draw();
  }

  upload.addEventListener("change", () => { addFiles(upload.files); upload.value = ""; });
  [layoutSelect, gapRange, edgeRange].forEach(el => el.addEventListener("input", draw));
  gapRange.addEventListener("input", () => document.getElementById("gapValue").textContent = `${gapRange.value}px`);
  edgeRange.addEventListener("input", () => document.getElementById("edgeValue").textContent = edgeRange.value);
  shapeAll.addEventListener("change", () => { items.forEach(item => item.shape = shapeAll.value); buildShapeControls(); draw(); });
  clear.addEventListener("click", () => {
    items.splice(0).forEach(item => URL.revokeObjectURL(item.url));
    ctx.clearRect(0,0,canvas.width,canvas.height);
    update();
  });
  download.addEventListener("click", () => {
    if (!items.length) return;
    const a = document.createElement("a");
    a.download = "picto-collage.png";
    a.href = canvas.toDataURL("image/png");
    a.click();
  });
  update();
})();
