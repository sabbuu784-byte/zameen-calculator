const { useState, useEffect, useCallback } = React;

const UNITS = {
  "اسکوائر فٹ":    { sqft: 1 },
  "اسکوائر میٹر":  { sqft: 10.7639 },
  "ایکڑ":          { sqft: 43560 },
  "ہیکٹیئر":       { sqft: 107639 },
  "اسکوائر گز":    { sqft: 9 },
  "بیگھہ (عمومی)": { sqft: 26910 },
  "کٹھہ":          { sqft: 1361.25 },
  "گنٹہ":          { sqft: 1089 },
  "ڈیسیمل":        { sqft: 435.6 },
  "آر":            { sqft: 1076.39 },
  "سینٹ":          { sqft: 435.6 },
  "کنال":          { sqft: 5445 },
  "مرلہ":          { sqft: 272.25 },
  "دھُر":          { sqft: 68.0625 },
  "لیچہ":          { sqft: 144 },
  "بِسوہ":         { sqft: 1350 },
  "بِسوہ کچہ":     { sqft: 1008 },
  "بِسوہ پکہ":     { sqft: 1350 },
  "بیگھہ پکہ":     { sqft: 27000 },
  "بیگھہ کچہ":     { sqft: 14400 },
};

const STATE_BIGHA = {
  "بہار":         { sqft: 27220, note: "بہار میں 1 بیگھہ = 20 کٹھہ" },
  "اتر پردیش":    { sqft: 27000, note: "یوپی میں 1 بیگھہ = 20 بِسوہ" },
  "راجستھان":     { sqft: 27225, note: "راجستھان میں 1 بیگھہ = 1618.7 مربع میٹر" },
  "ہریانہ":       { sqft: 27225, note: "ہریانہ میں 1 بیگھہ = 20 بِسوہ" },
  "پنجاب":        { sqft: 5445,  note: "پنجاب میں 1 بیگھہ = 4 کنال" },
  "مغربی بنگال":  { sqft: 14400, note: "بنگال میں 1 بیگھہ = 20 کٹھہ" },
  "آسام":         { sqft: 14400, note: "آسام میں 1 بیگھہ = 5 کٹھہ" },
  "مدھیہ پردیش":  { sqft: 12000, note: "ایم پی میں 1 بیگھہ = 20 بِسوہ کچہ" },
};

const QUICK = [
  { from: "ایکڑ",          to: "بیگھہ (عمومی)", label: "ایکڑ ← بیگھہ" },
  { from: "بیگھہ (عمومی)", to: "ایکڑ",          label: "بیگھہ ← ایکڑ" },
  { from: "اسکوائر فٹ",    to: "ڈیسیمل",        label: "فٹ ← ڈیسیمل" },
  { from: "ڈیسیمل",        to: "اسکوائر فٹ",    label: "ڈیسیمل ← فٹ" },
  { from: "مرلہ",          to: "اسکوائر فٹ",    label: "مرلہ ← فٹ" },
  { from: "کنال",          to: "ایکڑ",           label: "کنال ← ایکڑ" },
];

function fmt(n) {
  if (!n && n !== 0) return "—";
  const s = parseFloat(n.toFixed(6));
  return s.toLocaleString("en-IN");
}

function convert(value, from, to) {
  if (!UNITS[from] || !UNITS[to] || isNaN(value)) return null;
  return (value * UNITS[from].sqft) / UNITS[to].sqft;
}

function Toast({ msg, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 2500);
    return () => clearTimeout(t);
  }, [onClose]);
  return React.createElement("div", {
    className: "fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-green-800 text-white px-5 py-3 rounded-2xl shadow-2xl text-sm font-medium animate-bounce-in"
  }, msg);
}

function ResultCard({ value, unit, onCopy, onShare }) {
  return React.createElement("div", {
    className: "rounded-2xl bg-gradient-to-br from-green-700 to-green-900 p-5 text-white shadow-lg"
  },
    React.createElement("p", { className: "text-green-200 text-xs mb-1 text-right" }, "نتیجہ"),
    React.createElement("p", { className: "text-3xl font-bold text-right", dir: "ltr" }, fmt(value)),
    React.createElement("p", { className: "text-green-200 text-sm text-right mt-1" }, unit),
    React.createElement("div", { className: "flex gap-2 mt-4 justify-end" },
      React.createElement("button", {
        onClick: onCopy,
        className: "bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-xl text-xs transition"
      }, "نتیجہ کاپی کریں"),
      React.createElement("button", {
        onClick: onShare,
        className: "bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-xl text-xs transition"
      }, "شیئر کریں")
    )
  );
}

function ConverterTab({ addHistory, toast }) {
  const unitKeys = Object.keys(UNITS);
  const [val, setVal] = useState("");
  const [from, setFrom] = useState("ایکڑ");
  const [to, setTo] = useState("بیگھہ (عمومی)");
  const [result, setResult] = useState(null);

  const doConvert = () => {
    const n = parseFloat(val);
    if (!val || isNaN(n)) { toast("براہ کرم عدد درج کریں"); return; }
    if (n < 0) { toast("غلط قیمت درج کی گئی ہے"); return; }
    const r = convert(n, from, to);
    setResult(r);
    addHistory({ type: "تبدیلی", input: val + " " + from, output: fmt(r) + " " + to });
  };

  const doSwap = () => { setFrom(to); setTo(from); setResult(null); };

  const handleCopy = () => { navigator.clipboard.writeText(fmt(result) + " " + to); toast("کاپی ہو گیا!"); };
  const handleShare = () => {
    const text = val + " " + from + " = " + fmt(result) + " " + to;
    if (navigator.share) navigator.share({ text });
    else { navigator.clipboard.writeText(text); toast("کاپی ہو گیا!"); }
  };

  return React.createElement("div", { className: "space-y-4" },
    React.createElement("div", { className: "bg-white rounded-2xl p-5 shadow-sm border border-gray-100" },
      React.createElement("label", { className: "block text-xs text-gray-500 text-right mb-1" }, "عدد درج کریں"),
      React.createElement("input", {
        type: "number",
        value: val,
        onChange: e => { setVal(e.target.value); setResult(null); },
        placeholder: "مثلاً: 1.5",
        className: "w-full border-2 border-gray-200 focus:border-green-500 rounded-xl px-4 py-3 text-right text-lg outline-none transition",
        dir: "ltr",
        inputMode: "decimal"
      })
    ),
    React.createElement("div", { className: "grid grid-cols-3 gap-2 items-end" },
      React.createElement("div", { className: "flex flex-col gap-1" },
        React.createElement("label", { className: "text-xs text-gray-500 text-right" }, "کس ناپ سے"),
        React.createElement("select", {
          value: from,
          onChange: e => { setFrom(e.target.value); setResult(null); },
          className: "w-full border-2 border-gray-200 focus:border-green-500 rounded-xl px-3 py-3 text-right bg-white text-sm outline-none transition",
          dir: "rtl"
        }, unitKeys.map(u => React.createElement("option", { key: u, value: u }, u)))
      ),
      React.createElement("button", {
        onClick: doSwap,
        className: "mb-1 p-2.5 bg-green-100 hover:bg-green-200 text-green-700 rounded-xl transition text-lg"
      }, "⇄"),
      React.createElement("div", { className: "flex flex-col gap-1" },
        React.createElement("label", { className: "text-xs text-gray-500 text-right" }, "کس ناپ میں"),
        React.createElement("select", {
          value: to,
          onChange: e => { setTo(e.target.value); setResult(null); },
          className: "w-full border-2 border-gray-200 focus:border-green-500 rounded-xl px-3 py-3 text-right bg-white text-sm outline-none transition",
          dir: "rtl"
        }, unitKeys.map(u => React.createElement("option", { key: u, value: u }, u)))
      )
    ),
    React.createElement("button", {
      onClick: doConvert,
      className: "w-full bg-gradient-to-r from-green-700 to-green-600 text-white py-4 rounded-2xl font-bold text-lg shadow-md transition active:scale-95"
    }, "حساب کریں"),
    result !== null && React.createElement(ResultCard, { value: result, unit: to, onCopy: handleCopy, onShare: handleShare }),
    React.createElement("div", null,
      React.createElement("p", { className: "text-xs text-gray-500 text-right mb-2" }, "جلدی تبدیلی"),
      React.createElement("div", { className: "grid grid-cols-2 gap-2" },
        QUICK.map(q => React.createElement("button", {
          key: q.label,
          onClick: () => { setFrom(q.from); setTo(q.to); setResult(null); },
          className: "text-xs bg-green-50 hover:bg-green-100 border border-green-200 text-green-800 rounded-xl px-3 py-2.5 text-right transition"
        }, q.label))
      )
    )
  );
}

function AreaTab({ addHistory, toast }) {
  const unitKeys = Object.keys(UNITS);
  const [len, setLen] = useState("");
  const [wid, setWid] = useState("");
  const [unit, setUnit] = useState("اسکوائر فٹ");
  const [result, setResult] = useState(null);

  const doCalc = () => {
    const l = parseFloat(len), w = parseFloat(wid);
    if (!len || isNaN(l)) { toast("لمبائی درج کریں"); return; }
    if (!wid || isNaN(w)) { toast("چوڑائی درج کریں"); return; }
    if (l <= 0 || w <= 0) { toast("غلط قیمت درج کی گئی ہے"); return; }
    const sqft = l * w;
    const r = convert(sqft, "اسکوائر فٹ", unit);
    setResult(r);
    addHistory({ type: "رقبہ", input: l + " × " + w + " فٹ", output: fmt(r) + " " + unit });
  };

  const handleCopy = () => { navigator.clipboard.writeText(fmt(result) + " " + unit); toast("کاپی ہو گیا!"); };
  const handleShare = () => {
    const text = len + " × " + wid + " فٹ = " + fmt(result) + " " + unit;
    if (navigator.share) navigator.share({ text });
    else { navigator.clipboard.writeText(text); toast("کاپی ہو گیا!"); }
  };

  return React.createElement("div", { className: "space-y-4" },
    React.createElement("div", { className: "bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-3" },
      React.createElement("p", { className: "text-sm text-gray-600 text-right" }, "لمبائی × چوڑائی (فٹ میں) درج کریں"),
      React.createElement("div", { className: "grid grid-cols-2 gap-3" },
        React.createElement("div", null,
          React.createElement("label", { className: "text-xs text-gray-500 block text-right mb-1" }, "لمبائی (فٹ)"),
          React.createElement("input", {
            type: "number", value: len,
            onChange: e => { setLen(e.target.value); setResult(null); },
            placeholder: "مثلاً: 100",
            className: "w-full border-2 border-gray-200 focus:border-green-500 rounded-xl px-3 py-3 text-right outline-none transition",
            dir: "ltr", inputMode: "decimal"
          })
        ),
        React.createElement("div", null,
          React.createElement("label", { className: "text-xs text-gray-500 block text-right mb-1" }, "چوڑائی (فٹ)"),
          React.createElement("input", {
            type: "number", value: wid,
            onChange: e => { setWid(e.target.value); setResult(null); },
            placeholder: "مثلاً: 50",
            className: "w-full border-2 border-gray-200 focus:border-green-500 rounded-xl px-3 py-3 text-right outline-none transition",
            dir: "ltr", inputMode: "decimal"
          })
        )
      )
    ),
    React.createElement("div", { className: "bg-white rounded-2xl p-4 shadow-sm border border-gray-100" },
      React.createElement("label", { className: "text-xs text-gray-500 block text-right mb-1" }, "نتیجہ کس ناپ میں چاہیے"),
      React.createElement("select", {
        value: unit,
        onChange: e => { setUnit(e.target.value); setResult(null); },
        className: "w-full border-2 border-gray-200 focus:border-green-500 rounded-xl px-3 py-3 text-right bg-white text-sm outline-none transition",
        dir: "rtl"
      }, unitKeys.map(u => React.createElement("option", { key: u, value: u }, u)))
    ),
    React.createElement("button", {
      onClick: doCalc,
      className: "w-full bg-gradient-to-r from-green-700 to-green-600 text-white py-4 rounded-2xl font-bold text-lg shadow-md transition active:scale-95"
    }, "رقبہ نکالیں"),
    result !== null && React.createElement(ResultCard, { value: result, unit, onCopy: handleCopy, onShare: handleShare })
  );
}

function StateTab({ addHistory, toast }) {
  const stateKeys = Object.keys(STATE_BIGHA);
  const [state, setState] = useState("بہار");
  const [val, setVal] = useState("");
  const [mode, setMode] = useState("bigha_to_acre");
  const [result, setResult] = useState(null);
  const info = STATE_BIGHA[state];

  const doCalc = () => {
    const n = parseFloat(val);
    if (!val || isNaN(n) || n <= 0) { toast("براہ کرم صحیح عدد درج کریں"); return; }
    let r;
    if (mode === "bigha_to_acre") {
      r = (n * info.sqft) / UNITS["ایکڑ"].sqft;
      addHistory({ type: "ریاستی بیگھہ", input: n + " بیگھہ (" + state + ")", output: fmt(r) + " ایکڑ" });
    } else {
      r = (n * UNITS["ایکڑ"].sqft) / info.sqft;
      addHistory({ type: "ریاستی بیگھہ", input: n + " ایکڑ (" + state + ")", output: fmt(r) + " بیگھہ" });
    }
    setResult(r);
  };

  const resultUnit = mode === "bigha_to_acre" ? "ایکڑ" : "بیگھہ";
  const handleCopy = () => { navigator.clipboard.writeText(fmt(result) + " " + resultUnit); toast("کاپی ہو گیا!"); };
  const handleShare = () => {
    const text = val + " → " + fmt(result) + " " + resultUnit + " (" + state + ")";
    if (navigator.share) navigator.share({ text });
    else { navigator.clipboard.writeText(text); toast("کاپی ہو گیا!"); }
  };

  return React.createElement("div", { className: "space-y-4" },
    React.createElement("div", { className: "bg-amber-50 border border-amber-200 rounded-2xl p-4 text-right" },
      React.createElement("p", { className: "text-amber-800 text-xs font-medium" }, "⚠️ مختلف ریاستوں میں بیگھہ کا ناپ الگ الگ ہے"),
      React.createElement("p", { className: "text-amber-700 text-xs mt-1" }, info.note)
    ),
    React.createElement("div", { className: "bg-white rounded-2xl p-4 shadow-sm border border-gray-100" },
      React.createElement("label", { className: "text-xs text-gray-500 block text-right mb-1" }, "ریاست چنیں"),
      React.createElement("select", {
        value: state,
        onChange: e => { setState(e.target.value); setResult(null); },
        className: "w-full border-2 border-gray-200 focus:border-green-500 rounded-xl px-3 py-3 text-right bg-white text-sm outline-none transition",
        dir: "rtl"
      }, stateKeys.map(s => React.createElement("option", { key: s, value: s }, s)))
    ),
    React.createElement("div", { className: "bg-white rounded-2xl p-4 shadow-sm border border-gray-100 space-y-3" },
      React.createElement("div", { className: "grid grid-cols-2 gap-2" },
        React.createElement("button", {
          onClick: () => { setMode("bigha_to_acre"); setResult(null); },
          className: "py-2.5 rounded-xl text-sm font-medium transition " + (mode === "bigha_to_acre" ? "bg-green-700 text-white" : "bg-gray-100 text-gray-600")
        }, "بیگھہ → ایکڑ"),
        React.createElement("button", {
          onClick: () => { setMode("acre_to_bigha"); setResult(null); },
          className: "py-2.5 rounded-xl text-sm font-medium transition " + (mode === "acre_to_bigha" ? "bg-green-700 text-white" : "bg-gray-100 text-gray-600")
        }, "ایکڑ → بیگھہ")
      ),
      React.createElement("input", {
        type: "number", value: val,
        onChange: e => { setVal(e.target.value); setResult(null); },
        placeholder: mode === "bigha_to_acre" ? "بیگھہ کی تعداد" : "ایکڑ کی تعداد",
        className: "w-full border-2 border-gray-200 focus:border-green-500 rounded-xl px-3 py-3 text-right outline-none transition",
        dir: "ltr", inputMode: "decimal"
      })
    ),
    React.createElement("button", {
      onClick: doCalc,
      className: "w-full bg-gradient-to-r from-green-700 to-green-600 text-white py-4 rounded-2xl font-bold text-lg shadow-md transition active:scale-95"
    }, "حساب کریں"),
    result !== null && React.createElement(ResultCard, { value: result, unit: resultUnit, onCopy: handleCopy, onShare: handleShare })
  );
}

function HistoryTab({ history, clearHistory }) {
  if (history.length === 0) return React.createElement("div", {
    className: "flex flex-col items-center justify-center py-16 text-gray-400"
  },
    React.createElement("p", { className: "text-4xl" }, "🕐"),
    React.createElement("p", { className: "mt-3 text-sm" }, "ابھی تک کوئی حساب نہیں ہوا"),
    React.createElement("p", { className: "text-xs mt-1" }, "پہلے حساب کریں، پھر یہاں دیکھیں")
  );

  return React.createElement("div", { className: "space-y-3" },
    React.createElement("div", { className: "flex justify-between items-center" },
      React.createElement("button", {
        onClick: clearHistory,
        className: "text-xs text-red-500 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-xl transition"
      }, "🗑️ سب مٹائیں"),
      React.createElement("p", { className: "text-xs text-gray-500" }, history.length + " حساب محفوظ")
    ),
    history.map((h, i) => React.createElement("div", {
      key: i,
      className: "bg-white rounded-2xl p-4 shadow-sm border border-gray-100"
    },
      React.createElement("div", { className: "flex justify-between items-start" },
        React.createElement("span", { className: "text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-lg" }, h.type),
        React.createElement("p", { className: "text-xs text-gray-400" }, h.time)
      ),
      React.createElement("p", { className: "text-sm text-gray-600 text-right mt-2", dir: "rtl" }, h.input),
      React.createElement("p", { className: "text-base font-bold text-green-800 text-right mt-0.5", dir: "rtl" }, "= " + h.output)
    ))
  );
}

function ReferenceTab() {
  const rows = Object.entries(UNITS).map(([name, info]) => ({
    name,
    sqft: info.sqft,
    sqm: (info.sqft / UNITS["اسکوائر میٹر"].sqft).toFixed(3),
    acre: (info.sqft / UNITS["ایکڑ"].sqft).toFixed(6),
  }));

  return React.createElement("div", { className: "space-y-3" },
    React.createElement("p", { className: "text-xs text-gray-500 text-right" }, "تمام ناپوں کا موازنہ"),
    React.createElement("div", { className: "overflow-x-auto rounded-2xl shadow-sm border border-gray-100" },
      React.createElement("table", { className: "w-full text-xs bg-white", dir: "rtl" },
        React.createElement("thead", null,
          React.createElement("tr", { className: "bg-green-700 text-white" },
            React.createElement("th", { className: "p-2.5 text-right" }, "ناپ"),
            React.createElement("th", { className: "p-2.5 text-left" }, "اسکوائر فٹ"),
            React.createElement("th", { className: "p-2.5 text-left" }, "میٹر"),
            React.createElement("th", { className: "p-2.5 text-left" }, "ایکڑ")
          )
        ),
        React.createElement("tbody", null,
          rows.map((r, i) => React.createElement("tr", {
            key: r.name,
            className: i % 2 === 0 ? "bg-white" : "bg-green-50"
          },
            React.createElement("td", { className: "p-2.5 font-medium text-green-900" }, r.name),
            React.createElement("td", { className: "p-2.5 text-left text-gray-700", dir: "ltr" }, r.sqft.toLocaleString("en-IN")),
            React.createElement("td", { className: "p-2.5 text-left text-gray-700", dir: "ltr" }, r.sqm),
            React.createElement("td", { className: "p-2.5 text-left text-gray-700", dir: "ltr" }, r.acre)
          ))
        )
      )
    )
  );
}

const TABS = [
  { id: "convert",   label: "تبدیلی",  icon: "🔄" },
  { id: "area",      label: "رقبہ",    icon: "📐" },
  { id: "state",     label: "ریاست",   icon: "🗺️" },
  { id: "reference", label: "جدول",    icon: "📊" },
  { id: "history",   label: "پرانا",   icon: "🕐" },
];

function App() {
  const [tab, setTab] = useState("convert");
  const [toastMsg, setToastMsg] = useState(null);
  const [history, setHistory] = useState(() => {
    try { const s = localStorage.getItem("zameen_history"); return s ? JSON.parse(s) : []; }
    catch { return []; }
  });

  const toast = useCallback((msg) => setToastMsg(msg), []);

  const addHistory = useCallback((entry) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
    const dateStr = now.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
    setHistory(prev => {
      const next = [{ ...entry, time: dateStr + " " + timeStr }, ...prev].slice(0, 20);
      try { localStorage.setItem("zameen_history", JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  const clearHistory = () => {
    setHistory([]);
    try { localStorage.removeItem("zameen_history"); } catch {}
    toast("تمام حساب مٹا دیے گئے");
  };

  return React.createElement("div", { className: "min-h-screen bg-gray-50", dir: "rtl" },
    React.createElement("header", { className: "sticky top-0 z-40 bg-gradient-to-l from-green-800 to-green-700 shadow-lg" },
      React.createElement("div", { className: "max-w-lg mx-auto px-4 py-4 flex items-center justify-between" },
        React.createElement("div", { className: "w-8" }),
        React.createElement("div", { className: "text-center" },
          React.createElement("h1", { className: "text-white font-bold text-lg leading-tight" }, "زمین پیمائش"),
          React.createElement("p", { className: "text-green-200 text-xs" }, "ہندوستانی کیلکولیٹر")
        ),
        React.createElement("div", { className: "w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center" },
          React.createElement("span", { className: "text-lg" }, "🌾")
        )
      ),
      React.createElement("div", { className: "max-w-lg mx-auto px-3 pb-3" },
        React.createElement("div", { className: "grid grid-cols-5 gap-1 bg-green-900/40 rounded-2xl p-1" },
          TABS.map(t => React.createElement("button", {
            key: t.id,
            onClick: () => setTab(t.id),
            className: "flex flex-col items-center gap-0.5 py-2 px-1 rounded-xl transition text-xs font-medium " +
              (tab === t.id ? "bg-white text-green-800 shadow" : "text-green-200 hover:text-white")
          },
            React.createElement("span", null, t.icon),
            React.createElement("span", { className: "text-[10px] leading-none" }, t.label)
          ))
        )
      )
    ),
    React.createElement("main", { className: "max-w-lg mx-auto px-4 py-5 pb-24" },
      tab === "convert"   && React.createElement(ConverterTab,  { addHistory, toast }),
      tab === "area"      && React.createElement(AreaTab,       { addHistory, toast }),
      tab === "state"     && React.createElement(StateTab,      { addHistory, toast }),
      tab === "reference" && React.createElement(ReferenceTab,  {}),
      tab === "history"   && React.createElement(HistoryTab,    { history, clearHistory })
    ),
    React.createElement("footer", { className: "fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur border-t border-gray-200 py-2 text-center" },
      React.createElement("p", { className: "text-[10px] text-gray-400" }, "ہندوستانی زمین پیمائش کیلکولیٹر • تمام ناپ تقریبی ہیں")
    ),
    toastMsg && React.createElement(Toast, { msg: toastMsg, onClose: () => setToastMsg(null) })
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(App));
