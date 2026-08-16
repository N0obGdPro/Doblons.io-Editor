// Exact roundRect from original game.js
CanvasRenderingContext2D.prototype.roundRect = function(b, c, a, g, e, d) {
    d = d || 1;
    a < 2 * e && (e = a / 2);
    g < 2 * e && (e = g / 2);
    this.beginPath();
    this.moveTo(b + e, c);
    this.arcTo(b + a * d, c, b + a * d, c + g, e);
    this.arcTo(b + a, c + g, b, c + g, e);
    this.arcTo(b, c + g, b, c, e);
    this.arcTo(b * (1 == d ? d : 1.2 * d), c, b + a * d, c, e);
    this.closePath();
    return this;
};

// Math shortcuts
var MathPI = Math.PI;
var MathCOS = Math.cos;
var MathSIN = Math.sin;
var MathABS = Math.abs;
var MathPOW = Math.pow;
var MathSQRT = Math.sqrt;
var MathMIN = Math.min;
var MathMAX = Math.max;
var MathATAN2 = Math.atan2;

// Main canvas
var canvas = document.getElementById('previewCanvas');
var ctx = canvas.getContext('2d');

// Game constants
var playerCanvasScale = 360;
var darkColor = "#4d4d4d";

// Player offscreen canvas (translated once, like the game)
var playerCanvas = document.createElement('canvas');
playerCanvas.width = playerCanvasScale;
playerCanvas.height = playerCanvasScale;
var playerContext = playerCanvas.getContext('2d');
playerContext.translate(playerCanvas.width / 2, playerCanvas.height / 2);
playerContext.lineJoin = "round";

// Boat state
var boat = {
    length: 100,
    width: 50,
    rearLength: 20,
    noseLength: 40,
    cannonLength: 25,
    cannonWidth: 27,
    viewMult: 1.1,
    cannons: 0,
    scatterCannons: 0,
    swivelCannons: 0,
    gatlinCannons: 0,
    twinCannons: 0,
    quadCannons: 0,
    bertaCannon: false,
    mineDropper: false,
    rearCannon: false,
    visible: true,
    dead: false,
    localX: 0,
    localY: 0,
    dir: 0,
    targetDir: 0,
    animMults: null,
    botId: 0
};

// ========== BOAT RENDER - EXACTLY FROM GAME.JS ==========
function renderBoat() {
    var a = boat;

    if (!a.visible || a.dead) return;

    var h = 0;
    var e = a.localX;
    var d = a.localY;

    if (a.animMults) {
        for (var f = 0; f < a.animMults.length; ++f) {
            if (a.animMults[f].plus) {
                a.animMults[f].mult += a.animMults[f].plus;
                if (1 <= a.animMults[f].mult) {
                    a.animMults[f].mult = 1;
                    a.animMults[f].plus = 0;
                }
                if (0.8 > a.animMults[f].mult) {
                    a.animMults[f].mult = 0.8;
                    a.animMults[f].plus *= -1;
                }
            }
        }
    }

    playerContext.lineWidth = 8.5;
    playerContext.clearRect(-(playerCanvasScale / 2), -(playerCanvasScale / 2), playerCanvasScale, playerCanvasScale);

    // Read body/cannon/stroke colors from editor UI
    var bodyFill = document.getElementById('c-body').value || "#949494";
    var cannonFill = document.getElementById('c-cannon').value || "#949494";
    var strokeCol = document.getElementById('c-stroke').value || "#4d4d4d";

    playerContext.fillStyle = bodyFill;
    playerContext.strokeStyle = strokeCol;

    var f = a.length - (a.rearLength + a.noseLength);
    var m = (2 * a.cannonLength + a.width + playerContext.lineWidth) * (a.animMults ? a.animMults[0].mult || 1 : 1);

    // Cannons (side)
    if (a.cannons) {
        var n = (f / a.cannons + 1) / 2 * -(a.cannons - 1);
        for (var k = 0; k < a.cannons; ++k) {
            playerContext.roundRect(-m / 2, n + f / a.cannons * k - a.cannonWidth / 2, m, a.cannonWidth, 0).stroke();
            playerContext.fill();
        }
    }

    // Scatter cannons
    if (a.scatterCannons) {
        playerContext.save();
        playerContext.rotate(MathPI / 2);
        n = (f / a.scatterCannons + 1) / 2 * -(a.scatterCannons - 1);
        for (k = 0; k < a.scatterCannons; ++k) {
            for (var p = 0; p < 2; ++p) {
                playerContext.roundRect(n + f / a.scatterCannons * k - a.cannonWidth / 2, -m / 2, a.cannonWidth, m / 2, 0, 1.3).stroke();
                playerContext.fill();
                playerContext.rotate(MathPI);
            }
        }
        playerContext.restore();
    }

    // Mine dropper
    if (a.mineDropper) {
        playerContext.roundRect(.55 * -(a.width / 2), -(a.length / 2) - 15 * (a.animMults ? a.animMults[2].mult || 1 : 1) + 2, .55 * a.width, 17, 0, 1.2).stroke();
        playerContext.fill();
    }

    // Rear cannon
    if (a.rearCannon) {
        playerContext.roundRect(.55 * -(a.width / 2), -(a.length / 2) - 15 * (a.animMults ? a.animMults[2].mult || 1 : 1) + 2, .55 * a.width, 17, 0).stroke();
        playerContext.fill();
    }

    // Bot color (from game: 1==purple, 2==green, 3==orange, 4==grey, 5==lime, else red)
    if (a.botId) {
        if (1 == a.botId) playerContext.fillStyle = "#b96bed";
        else if (2 == a.botId) playerContext.fillStyle = "#6FED6B";
        else if (3 == a.botId) playerContext.fillStyle = "#EDB76B";
        else if (4 == a.botId) { playerContext.fillStyle = "#696969"; h = a.cannonWidth / 1.5; }
        else if (5 == a.botId) playerContext.fillStyle = "#9BEB6D";
        else playerContext.fillStyle = bodyFill;
    } else {
        playerContext.fillStyle = bodyFill;
    }

    // Boat body
    playerContext.beginPath();
    playerContext.moveTo(0, -(a.length / 2));
    playerContext.lineTo(a.width / 2 * .55, -(a.length / 2));
    playerContext.lineTo(a.width / 2, -(a.length / 2) + a.rearLength);
    playerContext.lineTo(a.width / 2, a.length / 2 - a.noseLength);
    playerContext.quadraticCurveTo(a.width / 2, a.length / 2 - a.noseLength / 2, 0, a.length / 2);
    playerContext.quadraticCurveTo(-(a.width / 2), a.length / 2 - a.noseLength / 2, -(a.width / 2), a.length / 2 - a.noseLength);
    playerContext.lineTo(-(a.width / 2), -(a.length / 2) + a.rearLength);
    playerContext.lineTo(.55 * -(a.width / 2), -(a.length / 2));
    playerContext.closePath();
    playerContext.stroke();
    playerContext.fill();

    // Swivel / Gatlin / Twin / Quad center cannons
    var q;
    var f2 = a.length;
    playerContext.fillStyle = cannonFill;
    m = MathMAX(1, a.swivelCannons || a.gatlinCannons || a.twinCannons || a.quadCannons);
    n = (f2 / m + 1) / 2 * (m - 1);

    // Swivel cannons
    for (k = 0; k < a.swivelCannons; ++k) {
        playerContext.save();
        p = n - f2 / m * k;
        q = MathPI / 2;
        playerContext.translate(0, p);
        playerContext.rotate(q);
        playerContext.roundRect(0, -(a.cannonWidth / 2.4), 2 * a.cannonLength * (a.animMults ? a.animMults[1].mult || 1 : 1), a.cannonWidth / 1.2, 0).stroke();
        playerContext.fill();
        playerContext.restore();
    }

    // Gatlin cannons
    for (k = 0; k < a.gatlinCannons; ++k) {
        playerContext.save();
        p = n - f2 / m * k;
        q = MathPI / 2;
        playerContext.translate(0, p);
        playerContext.rotate(q);
        playerContext.roundRect(0, -(a.cannonWidth / 2.5), 2.1 * a.cannonLength * (a.animMults ? a.animMults[1].mult || 1 : 1), a.cannonWidth / 1.25, 0).stroke();
        playerContext.fill();
        playerContext.beginPath();
        playerContext.moveTo(0, 0);
        playerContext.lineTo(2.1 * a.cannonLength * (a.animMults ? a.animMults[1].mult || 1 : 1), 0);
        playerContext.closePath();
        playerContext.stroke();
        playerContext.restore();
    }

    // Berta cannon
    if (a.bertaCannon) {
        playerContext.save();
        q = MathPI / 2;
        playerContext.rotate(q);
        h = a.cannonWidth / 1.4;
        playerContext.roundRect(-(a.cannonWidth / 2), 0, a.cannonWidth, 3 * a.cannonLength * (a.animMults ? a.animMults[1].mult || 1 : 1), 0, 1.2).stroke();
        playerContext.fill();
        playerContext.restore();
    }

    // Twin / Quad cannons
    var r = 2;
    var t = MathPI;
    if (a.quadCannons) { r = 4; t = MathPI / 2; }
    for (k = 0; k < (a.twinCannons || a.quadCannons); ++k) {
        p = n - f2 / m * k;
        q = MathPI / 2;
        playerContext.save();
        playerContext.translate(0, p);
        playerContext.rotate(q);
        for (p = 0; p < r; ++p) {
            playerContext.roundRect(0, -(a.cannonWidth / 2.4), 2.1 * a.cannonLength * (a.animMults ? a.animMults[1].mult || 1 : 1), a.cannonWidth / 1.25, 0).stroke();
            playerContext.fill();
            playerContext.rotate(t);
        }
        playerContext.restore();
    }

    // Center circles
    for (k = 0; k < m; ++k) {
        playerContext.fillStyle = cannonFill;
        playerContext.beginPath();
        playerContext.arc(0, n - f2 / m * k, h ? h : MathMAX(10, 13 * a.viewMult), 0, 2 * Math.PI);
        playerContext.stroke();
        playerContext.fill();
    }
}

// ========== MAIN RENDER LOOP ==========
function render() {
    var w = canvas.width;
    var h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    // Background
    ctx.fillStyle = 'rgba(40, 40, 40, 0.15)';
    ctx.fillRect(0, 0, w, h);

    // Grid
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    for (var x = 0; x < w; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (var y = 0; y < h; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

    // Read UI values
    boat.length = parseFloat(document.getElementById('s-length').value);
    boat.width = parseFloat(document.getElementById('s-width').value);
    boat.rearLength = parseFloat(document.getElementById('s-rearLength').value);
    boat.noseLength = parseFloat(document.getElementById('s-noseLength').value);
    boat.cannonLength = parseFloat(document.getElementById('s-cannonLength').value);
    boat.cannonWidth = parseFloat(document.getElementById('s-cannonWidth').value);
    boat.viewMult = parseFloat(document.getElementById('s-viewMult').value);

    // Render boat
    playerContext.save();
    renderBoat();
    playerContext.restore();

    // Draw to main canvas
    ctx.save();
    ctx.translate(w / 2, h / 2);
    var scale = Math.min(w, h) / playerCanvasScale * 0.85;
    ctx.scale(scale, scale);
    ctx.drawImage(playerCanvas, -playerCanvasScale / 2, -playerCanvasScale / 2);
    ctx.restore();

    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.font = '14px regularF, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Boat Preview', w / 2, 28);

    requestAnimationFrame(render);
}

// ========== UI BINDINGS ==========
function setupBindings() {
    // Slider labels
    var sliderIds = ['length', 'width', 'rearLength', 'noseLength', 'cannonLength', 'cannonWidth', 'viewMult'];
    sliderIds.forEach(function(name) {
        var s = document.getElementById('s-' + name);
        var v = document.getElementById('v-' + name);
        s.addEventListener('input', function() { v.textContent = this.value; });
    });

    // Weapon +/- buttons
    document.querySelectorAll('.btn-minus, .btn-plus').forEach(function(btn) {
        btn.addEventListener('click', function() {
            var w = this.getAttribute('data-w');
            var span = document.getElementById('w-' + w);
            var val = parseInt(span.textContent) || 0;
            if (this.classList.contains('btn-plus')) { if (val < 20) val++; }
            else { if (val > 0) val--; }
            span.textContent = val;
            boat[w] = val;
        });
    });

    // Toggle weapons
    document.querySelectorAll('.weapon-toggle').forEach(function(btn) {
        btn.addEventListener('click', function() {
            var on = this.classList.contains('on');
            if (on) {
                this.classList.remove('on'); this.classList.add('off'); this.textContent = 'OFF';
            } else {
                this.classList.remove('off'); this.classList.add('on'); this.textContent = 'ON';
            }
            boat[this.id.replace('t-', '')] = !on;
        });
    });

    // Color pickers
    document.querySelectorAll('.color-picker').forEach(function(p) {
        p.addEventListener('input', function() {
            document.getElementById('h-' + this.id.split('-')[1]).textContent = this.value;
        });
    });

    // Save as PNG
    document.getElementById('btn-save').addEventListener('click', function() {
        var EXP = 1200;
        var expC = document.createElement('canvas');
        expC.width = expC.height = EXP;
        var expX = expC.getContext('2d');

        expX.fillStyle = 'rgba(40,40,40,0.08)';
        expX.fillRect(0, 0, EXP, EXP);
        expX.strokeStyle = 'rgba(255,255,255,0.06)';
        expX.lineWidth = 1;
        for (var i = 0; i < EXP; i += 60) { expX.beginPath(); expX.moveTo(i, 0); expX.lineTo(i, EXP); expX.stroke(); expX.beginPath(); expX.moveTo(0, i); expX.lineTo(EXP, i); expX.stroke(); }

        var tmpC = document.createElement('canvas');
        tmpC.width = tmpC.height = playerCanvasScale;
        var tmpX = tmpC.getContext('2d');
        tmpX.translate(tmpC.width / 2, tmpC.height / 2);
        tmpX.lineJoin = "round";

        // Save global context
        var savedCtx = playerContext;
        var savedCanvas = playerCanvas;
        playerCanvas = tmpC;
        playerContext = tmpX;
        try {
            renderBoat();
        } finally {
            playerCanvas = savedCanvas;
            playerContext = savedCtx;
        }

        expX.save();
        expX.translate(EXP / 2, EXP / 2);
        expX.scale(EXP / playerCanvasScale * 0.9, EXP / playerCanvasScale * 0.9);
        expX.drawImage(tmpC, -playerCanvasScale / 2, -playerCanvasScale / 2);
        expX.restore();

        var lnk = document.createElement('a');
        lnk.download = 'boat_doblons_editor.png';
        lnk.href = expC.toDataURL('image/png');
        document.body.appendChild(lnk);
        lnk.click();
        document.body.removeChild(lnk);
    });

    // Save as SVG (a scalable version of the current boat design)
    document.getElementById('btn-svg').addEventListener('click', function() {
        var a = boat;
        var body = document.getElementById('c-body').value;
        var cannon = document.getElementById('c-cannon').value;
        var stroke = document.getElementById('c-stroke').value;
        var lineWidth = 8.5;
        var innerLength = a.length - a.rearLength - a.noseLength;
        var sideLength = 2 * a.cannonLength + a.width + lineWidth;
        var elements = [];
        var style = 'stroke="' + stroke + '" stroke-width="' + lineWidth + '" stroke-linejoin="round"';
        function rect(x, y, width, height, fill, extra) {
            elements.push('<rect x="' + x + '" y="' + y + '" width="' + width + '" height="' + height + '" rx="1" fill="' + fill + '" ' + style + (extra || '') + '/>');
        }

        // Side cannons
        if (a.cannons) {
            var start = (innerLength / a.cannons + 1) / 2 * -(a.cannons - 1);
            for (var i = 0; i < a.cannons; i++) rect(-sideLength / 2, start + innerLength / a.cannons * i - a.cannonWidth / 2, sideLength, a.cannonWidth, body);
        }
        // Scatter cannons
        if (a.scatterCannons) {
            start = (innerLength / a.scatterCannons + 1) / 2 * -(a.scatterCannons - 1);
            for (i = 0; i < a.scatterCannons; i++) {
                var sy = start + innerLength / a.scatterCannons * i;
                rect(-sideLength / 2, sy - a.cannonWidth / 2, sideLength / 2, a.cannonWidth, body);
                rect(0, sy - a.cannonWidth / 2, sideLength / 2, a.cannonWidth, body);
            }
        }
        if (a.mineDropper || a.rearCannon) rect(-.55 * a.width / 2, -a.length / 2 - 13, .55 * a.width, 17, body);

        // Hull
        var halfW = a.width / 2;
        var top = -a.length / 2;
        var bottom = a.length / 2;
        elements.push('<path d="M 0 ' + top + ' L ' + (.55 * halfW) + ' ' + top + ' L ' + halfW + ' ' + (top + a.rearLength) + ' L ' + halfW + ' ' + (bottom - a.noseLength) + ' Q ' + halfW + ' ' + (bottom - a.noseLength / 2) + ' 0 ' + bottom + ' Q ' + (-halfW) + ' ' + (bottom - a.noseLength / 2) + ' ' + (-halfW) + ' ' + (bottom - a.noseLength) + ' L ' + (-halfW) + ' ' + (top + a.rearLength) + ' L ' + (-.55 * halfW) + ' ' + top + ' Z" fill="' + body + '" ' + style + '/>');

        var centerCount = Math.max(1, a.swivelCannons || a.gatlinCannons || a.twinCannons || a.quadCannons);
        var centerStart = (a.length / centerCount + 1) / 2 * (centerCount - 1);
        function centerY(index) { return centerStart - a.length / centerCount * index; }
        for (i = 0; i < a.swivelCannons; i++) rect(0, centerY(i) - a.cannonWidth / 2.4, 2 * a.cannonLength, a.cannonWidth / 1.2, cannon);
        for (i = 0; i < a.gatlinCannons; i++) rect(0, centerY(i) - a.cannonWidth / 2.5, 2.1 * a.cannonLength, a.cannonWidth / 1.25, cannon);
        if (a.bertaCannon) rect(-a.cannonWidth / 2, 0, a.cannonWidth, 3 * a.cannonLength, cannon);
        var multiCount = a.twinCannons || a.quadCannons;
        var barrels = a.quadCannons ? 4 : 2;
        for (i = 0; i < multiCount; i++) {
            for (var b = 0; b < barrels; b++) {
                var angle = (Math.PI * 2 / barrels) * b;
                var bx = Math.cos(angle) * a.cannonLength * .55;
                var by = centerY(i) + Math.sin(angle) * a.cannonLength * .55;
                rect(bx, by - a.cannonWidth / 2.5, 2.1 * a.cannonLength, a.cannonWidth / 1.25, cannon, ' transform="rotate(' + (angle * 180 / Math.PI) + ' ' + bx + ' ' + by + ')" ');
            }
        }
        for (i = 0; i < centerCount; i++) elements.push('<circle cx="0" cy="' + centerY(i) + '" r="' + Math.max(10, 13 * a.viewMult) + '" fill="' + cannon + '" ' + style + '/>');

        var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" viewBox="-180 -180 360 360"><rect x="-180" y="-180" width="360" height="360" fill="#7786c4"/><g>' + elements.join('') + '</g></svg>';
        var blob = new Blob([svg], {type: 'image/svg+xml;charset=utf-8'});
        var url = URL.createObjectURL(blob);
        var lnk = document.createElement('a');
        lnk.download = 'boat_doblons_editor.svg';
        lnk.href = url;
        document.body.appendChild(lnk);
        lnk.click();
        document.body.removeChild(lnk);
        URL.revokeObjectURL(url);
    });

    // Reset
    document.getElementById('btn-reset').addEventListener('click', function() {
        var dims = {length: 100, width: 50, rearLength: 20, noseLength: 40, cannonLength: 25, cannonWidth: 27, viewMult: 1.1};
        Object.keys(dims).forEach(function(k) {
            document.getElementById('s-' + k).value = dims[k];
            document.getElementById('v-' + k).textContent = dims[k];
            boat[k] = dims[k];
        });
        ['cannons','scatterCannons','swivelCannons','gatlinCannons','twinCannons','quadCannons'].forEach(function(w) {
            document.getElementById('w-' + w).textContent = '0';
            boat[w] = 0;
        });
        ['bertaCannon','mineDropper','rearCannon'].forEach(function(t) {
            var btn = document.getElementById('t-' + t);
            btn.classList.remove('on'); btn.classList.add('off'); btn.textContent = 'OFF';
            boat[t] = false;
        });
        document.getElementById('c-body').value = '#EA6D6C';
        document.getElementById('c-cannon').value = '#949494';
        document.getElementById('c-stroke').value = '#525252';
        document.getElementById('h-body').textContent = '#EA6D6C';
        document.getElementById('h-cannon').textContent = '#949494';
        document.getElementById('h-stroke').textContent = '#525252';
    });
}

// ========== INIT ==========
setupBindings();
render();
