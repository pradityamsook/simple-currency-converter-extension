document.addEventListener("mouseup", async (e) => {
  const selection = window.getSelection().toString().trim();
  if (!selection) return;

  const parsed = parseCurrency(selection);
  if (!parsed) return;

  const { amount, currency } = parsed;

  const result = await chrome.runtime.sendMessage({
    type: "CONVERT",
    amount,
    fromCurrency: currency,
    toCurrency: "THB"
  });

  showPopup(e.pageX, e.pageY, result);
});

function parseCurrency(text) {
  const symbolMap = {
    "$": "USD",
    "€": "EUR",
    "£": "GBP",
    "¥": "JPY",
    "₹": "INR",
    "₩": "KRW",
    "฿": "THB"
  }

  // 1. match symbol หน้า เช่น $100
  let match = text.match(/([€$฿¥£₹₩])\s?([\d,\.]+)/);
  if (match) {
    return {
      amount: parseFloat(match[2].replace(/,/g, "")),
      currency: symbolMap[match[1]]
    };
  }

  // 2. match symbol หลัง เช่น 100$
  match = text.match(/([\d,\.]+)\s?([€$฿¥£₹₩])/);
  if (match) {
    return {
      amount: parseFloat(match[1].replace(/,/g, "")),
      currency: symbolMap[match[2]]
    };
  }

  // 3. match code เช่น 100 USD
  match = text.match(/([\d,\.]+)\s?(USD|EUR|THB|JPY|GBP|INR|KRW)/i);
  if (match) {
    return {
      amount: parseFloat(match[1].replace(/,/g, "")),
      currency: match[2].toUpperCase()
    };
  }

  return null;
}

function showPopup(x, y, text) {
  let popup = document.getElementById("currency-popup");

  if (!popup) {
    popup = document.createElement("div");
    popup.id = "currency-popup";
    document.body.appendChild(popup);
  }

  popup.innerText = text;
  popup.style.left = x + "px";
  popup.style.top = y + "px";
  popup.style.display = "block";

  setTimeout(() => popup.style.display = "none", 3000);
}