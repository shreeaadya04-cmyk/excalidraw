var canvas = document.getElementById("board");
var ctx = canvas.getContext("2d");

var allTools = document.querySelectorAll(".tool");

var colorPicker = document.getElementById("colorPicker");
var sizePicker = document.getElementById("sizePicker");

var undoBtn = document.getElementById("undoBtn");
var redoBtn = document.getElementById("redoBtn");
var clearBtn = document.getElementById("clearBtn");

var currentToolText = document.getElementById("currentToolText");

var selectedTool = "pencil";

var isMouseDown = false;

var startX = 0;
var startY = 0;

var drawings = [];
var redoDrawings = [];

var pencilPoints = [];

function resizeCanvas() {
  canvas.width = canvas.parentElement.clientWidth;
  canvas.height = canvas.parentElement.clientHeight;
  drawAllThings();
}

window.addEventListener("load", function () {
  resizeCanvas();

  var oldDrawing = localStorage.getItem("excalidrawData");

  if (oldDrawing != null) {
    drawings = JSON.parse(oldDrawing);
    drawAllThings();
  }
});

window.addEventListener("resize", function () {
  resizeCanvas();
});

for (var i = 0; i < allTools.length; i++) {
  allTools[i].addEventListener("click", function () {
    for (var j = 0; j < allTools.length; j++) {
      allTools[j].classList.remove("active");
    }

    this.classList.add("active");

    selectedTool = this.getAttribute("data-tool");

    currentToolText.innerText = "Current Tool: " + this.innerText;
  });
}

canvas.addEventListener("mousedown", function (event) {
  var mouse = getMousePosition(event);

  startX = mouse.x;
  startY = mouse.y;

  if (selectedTool == "text") {
    addText(startX, startY);
    return;
  }

  isMouseDown = true;

  if (selectedTool == "pencil") {
    pencilPoints = [];
    pencilPoints.push({
      x: startX,
      y: startY
    });
  }
});

canvas.addEventListener("mousemove", function (event) {
  if (isMouseDown == false) {
    return;
  }

  var mouse = getMousePosition(event);

  var currentX = mouse.x;
  var currentY = mouse.y;

  drawAllThings();

  if (selectedTool == "pencil") {
    pencilPoints.push({
      x: currentX,
      y: currentY
    });

    drawPencil({
      type: "pencil",
      points: pencilPoints,
      color: colorPicker.value,
      size: sizePicker.value
    });
  }

  if (selectedTool == "rect") {
    drawRectangle({
      type: "rect",
      x: startX,
      y: startY,
      w: currentX - startX,
      h: currentY - startY,
      color: colorPicker.value,
      size: sizePicker.value
    });
  }

  if (selectedTool == "circle") {
    drawCircle({
      type: "circle",
      x: startX,
      y: startY,
      w: currentX - startX,
      h: currentY - startY,
      color: colorPicker.value,
      size: sizePicker.value
    });
  }

  if (selectedTool == "line") {
    drawLine({
      type: "line",
      x1: startX,
      y1: startY,
      x2: currentX,
      y2: currentY,
      color: colorPicker.value,
      size: sizePicker.value
    });
  }

  if (selectedTool == "arrow") {
    drawArrow({
      type: "arrow",
      x1: startX,
      y1: startY,
      x2: currentX,
      y2: currentY,
      color: colorPicker.value,
      size: sizePicker.value
    });
  }
});

canvas.addEventListener("mouseup", function (event) {
  if (isMouseDown == false) {
    return;
  }

  var mouse = getMousePosition(event);

  var endX = mouse.x;
  var endY = mouse.y;

  var finalDrawing = null;

  if (selectedTool == "pencil") {
    finalDrawing = {
      type: "pencil",
      points: pencilPoints,
      color: colorPicker.value,
      size: sizePicker.value
    };
  }

  if (selectedTool == "rect") {
    finalDrawing = {
      type: "rect",
      x: startX,
      y: startY,
      w: endX - startX,
      h: endY - startY,
      color: colorPicker.value,
      size: sizePicker.value
    };
  }

  if (selectedTool == "circle") {
    finalDrawing = {
      type: "circle",
      x: startX,
      y: startY,
      w: endX - startX,
      h: endY - startY,
      color: colorPicker.value,
      size: sizePicker.value
    };
  }

  if (selectedTool == "line") {
    finalDrawing = {
      type: "line",
      x1: startX,
      y1: startY,
      x2: endX,
      y2: endY,
      color: colorPicker.value,
      size: sizePicker.value
    };
  }

  if (selectedTool == "arrow") {
    finalDrawing = {
      type: "arrow",
      x1: startX,
      y1: startY,
      x2: endX,
      y2: endY,
      color: colorPicker.value,
      size: sizePicker.value
    };
  }

  if (finalDrawing != null) {
    drawings.push(finalDrawing);

    redoDrawings = [];

    saveToLocalStorage();
  }

  isMouseDown = false;
  pencilPoints = [];

  drawAllThings();
});

canvas.addEventListener("mouseleave", function () {
  isMouseDown = false;
});

undoBtn.addEventListener("click", function () {
  undoDrawing();
});

redoBtn.addEventListener("click", function () {
  redoDrawing();
});

clearBtn.addEventListener("click", function () {
  var userAnswer = confirm("Do you really want to clear the board?");

  if (userAnswer == true) {
    drawings = [];
    redoDrawings = [];

    saveToLocalStorage();
    drawAllThings();
  }
});

document.addEventListener("keydown", function (event) {
  if (event.ctrlKey == true && event.key == "z") {
    event.preventDefault();
    undoDrawing();
  }

  if (event.ctrlKey == true && event.key == "y") {
    event.preventDefault();
    redoDrawing();
  }
});

function getMousePosition(event) {
  var rect = canvas.getBoundingClientRect();

  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top
  };
}

function addText(x, y) {
  var userText = prompt("Enter your text");

  if (userText == null || userText.trim() == "") {
    return;
  }

  var textData = {
    type: "text",
    x: x,
    y: y,
    text: userText,
    color: colorPicker.value,
    size: sizePicker.value
  };

  drawings.push(textData);

  redoDrawings = [];

  saveToLocalStorage();
  drawAllThings();
}

function undoDrawing() {
  if (drawings.length == 0) {
    return;
  }

  var lastDrawing = drawings.pop();

  redoDrawings.push(lastDrawing);

  saveToLocalStorage();
  drawAllThings();
}

function redoDrawing() {
  if (redoDrawings.length == 0) {
    return;
  }

  var drawingAgain = redoDrawings.pop();

  drawings.push(drawingAgain);

  saveToLocalStorage();
  drawAllThings();
}

function saveToLocalStorage() {
  localStorage.setItem("excalidrawData", JSON.stringify(drawings));
}

function drawAllThings() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawSmallDots();

  for (var i = 0; i < drawings.length; i++) {
    var item = drawings[i];

    if (item.type == "pencil") {
      drawPencil(item);
    }

    if (item.type == "rect") {
      drawRectangle(item);
    }

    if (item.type == "circle") {
      drawCircle(item);
    }

    if (item.type == "line") {
      drawLine(item);
    }

    if (item.type == "arrow") {
      drawArrow(item);
    }

    if (item.type == "text") {
      drawText(item);
    }
  }
}

function drawSmallDots() {
  ctx.fillStyle = "#e8e3d8";

  for (var x = 20; x < canvas.width; x = x + 24) {
    for (var y = 20; y < canvas.height; y = y + 24) {
      ctx.beginPath();
      ctx.arc(x, y, 1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawPencil(item) {
  if (item.points.length < 2) {
    return;
  }

  ctx.beginPath();
  ctx.strokeStyle = item.color;
  ctx.lineWidth = item.size;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  for (var i = 0; i < item.points.length; i++) {
    var point = item.points[i];

    if (i == 0) {
      ctx.moveTo(point.x, point.y);
    } else {
      ctx.lineTo(point.x, point.y);
    }
  }

  ctx.stroke();
}

function drawRectangle(item) {
  ctx.beginPath();
  ctx.strokeStyle = item.color;
  ctx.lineWidth = item.size;
  ctx.strokeRect(item.x, item.y, item.w, item.h);
}

function drawCircle(item) {
  var centerX = item.x + item.w / 2;
  var centerY = item.y + item.h / 2;

  var radiusX = Math.abs(item.w / 2);
  var radiusY = Math.abs(item.h / 2);

  ctx.beginPath();
  ctx.strokeStyle = item.color;
  ctx.lineWidth = item.size;
  ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawLine(item) {
  ctx.beginPath();
  ctx.strokeStyle = item.color;
  ctx.lineWidth = item.size;
  ctx.lineCap = "round";
  ctx.moveTo(item.x1, item.y1);
  ctx.lineTo(item.x2, item.y2);
  ctx.stroke();
}

function drawArrow(item) {
  drawLine(item);

  var angle = Math.atan2(item.y2 - item.y1, item.x2 - item.x1);

  var arrowLength = 16;

  ctx.beginPath();
  ctx.fillStyle = item.color;

  ctx.moveTo(item.x2, item.y2);

  ctx.lineTo(
    item.x2 - arrowLength * Math.cos(angle - Math.PI / 6),
    item.y2 - arrowLength * Math.sin(angle - Math.PI / 6)
  );

  ctx.lineTo(
    item.x2 - arrowLength * Math.cos(angle + Math.PI / 6),
    item.y2 - arrowLength * Math.sin(angle + Math.PI / 6)
  );

  ctx.closePath();
  ctx.fill();
}

function drawText(item) {
  ctx.fillStyle = item.color;

  var fontSize = Number(item.size) * 4 + 14;

  ctx.font = fontSize + "px Arial";
  ctx.fillText(item.text, item.x, item.y);
}