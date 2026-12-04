$(window).on("load", () => {
	$("input").on("input", parseInputs);
	$(document).on("click", "button", processAction);
});

async function processAction() {
	$a = $(this).attr("action");

	if ($a == "pasteHex") {
		$p = await getPaste();
		putHex($p);
		trigger("hex");
	}
	if ($a == "pasteRgb") {
		$p = await getPaste();
		putRgb($p);
		trigger("rgb");
	}
	if ($a == "pasteCmyk") {
		$p = await getPaste();
		putCmyk($p);
		trigger("cmyk");
	}
	if ($a == "copyHsl") {
		putCopy(getHsl());
	}
}

function parseInputs() {
	cleanInputs();
	$k = $(this).attr("key");
	if (!$k) {
		return false;
	}
	if ($k == "rgb") {
		rgbToHex();
		rgbToCmyk();
	}
	if ($k == "hex") {
		hexToRgb();
		rgbToCmyk();
	}
	if ($k == "cmyk") {
		cmykToRgb();
		rgbToHex();
	}
	rgbToHsl();
}

function cleanInputs() {
	cleanHex();
	cleanRgb();
	cleanCmyk();
}

function cleanHex() {
	return getHex() && putHex(cleanValue(getHex(), "hex"));
}

function cleanRgb() {
	return getRgb() && putRgb(cleanValue(getRgb(), "rgb"));
}

function cleanCmyk() {
	return getCmyk() && putCmyk(cleanValue(getCmyk(), "cmyk"));
}

function cleanValue($v, $t) {
	$v = $v.toLowerCase();
	if ($t == "hex") {
		$v = $v.replace(/[^a-f0-9#]/g, "");
		$v = $v.replace(/(?!^)#/g, "");
		$v = $v.startsWith("#") ? $v.slice(0, 7) : $v.slice(0, 6);
	}
	if ($t == "rgb") {
		$v = $v.replace(/[\s/]/g, ",");
		$v = $v.replace(/[^0-9,.]/g, "");
		$v = $v.split(",", 4);
		$v.forEach((v, k, a) => {
			a[k] = Math.round(parseFloat(v) * 100) / 100;
			if (k == 3) {
				a[k] > 100 && (a[k] = 100);
			} else {
				a[k] > 255 && (a[k] = 255);
			}
			Number.isNaN(a[k]) && (a[k] = 0);
		});
		$v = $v.join(",");
	}
	if ($t == "cmyk") {
		$v = $v.replace(/[\s/]/g, ",");
		$v = $v.replace(/[^0-9,.]/g, "");
		$v = $v.split(",", 4);
		$v.forEach((v, k, a) => {
			a[k] = round2(parseFloat(v));
			a[k] > 100 && (a[k] = 100);
			Number.isNaN(a[k]) && (a[k] = 0);
		});
		$v = $v.join(",");
	}
	return $v;
}
function getRgb() {
	return $('input[key="rgb"]').val();
}
function putRgb(_) {
	$('input[key="rgb"]').val(_);
}
function getHex() {
	return $('input[key="hex"]').val();
}
function putHex(_) {
	$('input[key="hex"]').val(_);
}
function getCmyk() {
	return $('input[key="cmyk"]').val();
}
function putCmyk(_) {
	$('input[key="cmyk"]').val(_);
}
function getHsl() {
	return $('input[key="hsl"]').val();
}
function putHsl(_) {
	$('input[key="hsl"]').val(_);
}

function rgbToHsl() {
	$_ = getRgb();
	$_ = $_.split(",", 4);
	!$_[0] && ($_[0] = 0);
	!$_[1] && ($_[1] = 0);
	!$_[2] && ($_[2] = 0);
	!$_[3] && ($_[3] = 100);
	$_.forEach((v, k, a) => {
		v = Math.abs(parseFloat(v));
		if (k == 3) {
			v > 1 && (v = v / 100);
		} else {
			v > 255 && (v = 255);
			v = v / 255;
		}
		a[k] = v;
	});

	[r, g, b, a] = [0, 1, 2, 3].map((i) => $_[i] ?? 0);

	max = Math.max(r, g, b);
	min = Math.min(r, g, b);
	d = max - min;

	l = Math.abs((max + min) / 2);
	s = d == 0 ? 0 : d / (1 - Math.abs(2 * l - 1));

	if (d == 0) {
		h = 0;
	} else {
		if (max == r) {
			h = 60 * ((g - b) / d);
			h < 0 && (h += 360);
		} else {
			if (max == g) {
				h = 60 * ((b - r) / d + 2);
			} else {
				if (max == b) {
					h = 60 * ((r - g) / d + 4);
				}
			}
		}
	}

	h = round2(h);
	[s, l, a] = [s, l, a].map((i) => round2(i * 100));

	putHsl(h + " " + s + "% " + l + "% / " + a + "%");
	showHsl(h, s, l, a);
}
function rgbToHex() {
	$_ = getRgb();
	$_ = $_.split(",", 3);
	!$_[0] && ($_[0] = 0);
	!$_[1] && ($_[1] = 0);
	!$_[2] && ($_[2] = 0);
	$_.forEach((v, k, a) => {
		v = Math.round(Math.abs(parseFloat(v)));
		v > 255 && (v = 255);
		a[k] = v.toString(16).padStart(2, "0");
	});
	putHex("#" + $_.join(""));
}
function rgbToCmyk() {
	$_ = getRgb();
	$_ = $_.split(",", 3);
	!$_[0] && ($_[0] = 0);
	!$_[1] && ($_[1] = 0);
	!$_[2] && ($_[2] = 0);
	$_.forEach((v, k, a) => {
		v = Math.round(Math.abs(parseFloat(v)));
		v > 255 && (v = 255);
		a[k] = v / 255;
	});
	r = $_[0] ?? 0;
	g = $_[1] ?? 0;
	b = $_[2] ?? 0;
	k = 1 - Math.max(r, g, b);
	if (k == 1) {
		c = 0;
		m = 0;
		y = 0;
	} else {
		c = (1 - r - k) / (1 - k);
		m = (1 - g - k) / (1 - k);
		y = (1 - b - k) / (1 - k);
		[c, m, y, k] = [c, m, y, k].map((i) => round2(Math.max(0, i) * 100));
	}
	putCmyk(c + "," + m + "," + y + "," + k);
}

function hexToRgb() {
	$_ = getHex();
	$_ = $_.replaceAll("#", "");
	$_ = [$_.slice(0, 2), $_.slice(2, 4), $_.slice(4, 6)];
	$_.forEach((v, k, a) => {
		v = Math.abs(parseInt(v, 16));
		a[k] = Number.isFinite(v) ? v : 0;
	});
	putRgb($_.join(",") + ",100");
}

function cmykToRgb() {
	$_ = getCmyk();
	$_ = $_.split(",", 4);
	!$_[0] && ($_[0] = 0);
	!$_[1] && ($_[1] = 0);
	!$_[2] && ($_[2] = 0);
	!$_[3] && ($_[3] = 0);
	$_.forEach((v, k, a) => {
		v = Math.abs(parseFloat(v));
		v > 100 && (v = 100);
		a[k] = v / 100;
	});
	[c, m, y, k] = [0, 1, 2, 3].map((i) => $_[i] ?? 0);

	r = round2(255 * (1 - c) * (1 - k));
	g = round2(255 * (1 - m) * (1 - k));
	b = round2(255 * (1 - y) * (1 - k));

	putRgb(r + "," + g + "," + b + ",100");
}

function round2(_) {
	return Math.round((_ + Number.EPSILON) * 100) / 100;
}

function showHsl(h, s, l, a) {
	$("color").css("background-color", "hsla(" + h + " " + s + "% " + l + "% / " + a + "%)");
}
async function getPaste() {
	try {
		$_ = await navigator.clipboard.readText();
		return $_;
	} catch (err) {
		console.error("paste failed");
	}
}
async function putCopy($_) {
	try {
		await navigator.clipboard.writeText($_);
		return $_;
	} catch (err) {
		console.error("copy failed");
	}
}

function trigger($_) {
	$('input[key="' + $_ + '"]').trigger("input");
}
