chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "CONVERT") {
    const url = `https://open.er-api.com/v6/latest/${msg.fromCurrency}`;

    fetch(url)
      .then(res => res.json())
      .then(data => {
        const rate = data.rates?.[msg.toCurrency];

        if (!rate) {
          sendResponse("❌ rate not found");
          return;
        }

        const result = msg.amount * rate;

        const formatted = result.toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        });

        sendResponse(
          `${msg.amount} ${msg.fromCurrency} ≈ ${formatted} ${msg.toCurrency}`
        );
      })
      .catch(err => {
        console.error(err);
        sendResponse("❌ API error");
      });

    return true;
  }
});