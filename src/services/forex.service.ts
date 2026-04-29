import axios from "axios";
import WebSocket from "ws";

const API_KEY = process.env.TWELVE_API_KEY || "";

// 🔥 todos los símbolos (REST)
const symbols = [
  "EUR/USD",
  "GBP/USD",
  "USD/JPY",
  "AUD/USD",
  "USD/CAD",
  "USD/CHF",
  "NZD/USD",
  "EUR/JPY"
];

// 🔥 SOLO UNO para WS
const symbolWS = "EUR/USD";

let prices: Record<string, number> = {};

export const getPrices = () => prices;

// ----------------------
// PRECIOS INICIALES
// ----------------------
export async function obtenerPreciosIniciales() {
  try {
    const url = `https://api.twelvedata.com/price?symbol=${symbols.join(",")}&apikey=${API_KEY}`;

    const response = await axios.get(url);
    const data = response.data;

    for (let symbol of symbols) {
      if (data[symbol]) {
        prices[symbol] = parseFloat(data[symbol].price);
      }
    }

    console.log("✅ Precios iniciales:", prices);

  } catch (error: any) {
    console.log("❌ Error inicial:", error.message);
  }
}

// ----------------------
// WEBSOCKET
// ----------------------
export function iniciarWebSocket(io: any) {

  const ws = new WebSocket(`wss://ws.twelvedata.com/v1/quotes/price?apikey=${API_KEY}`);

  ws.on("open", () => {

    console.log("🔥 WS conectado");

    ws.send(JSON.stringify({
      action: "subscribe",
      params: {
        symbols: symbolWS // 👈 SOLO UNO
      }
    }));

  });

  ws.on("message", (data) => {

    const json = JSON.parse(data.toString());

    console.log("📩 WS:", json);

    if (json.event === "price") {

      prices[json.symbol] = parseFloat(json.price);

      console.log("📊 UPDATE:", json.symbol, json.price);

      io.emit("forex", prices);

    }

  });

  ws.on("close", () => {
    console.log("⚠️ WS cerrado, reconectando...");
    setTimeout(() => iniciarWebSocket(io), 5000);
  });

}

// ----------------------
// POLLING REST (para los demás)
// ----------------------
export function iniciarPolling(io: any) {

  setInterval(async () => {

    try {

      const url = `https://api.twelvedata.com/price?symbol=${symbols.join(",")}&apikey=${API_KEY}`;
      const response = await axios.get(url);
      const data = response.data;

      for (let symbol of symbols) {
        if (data[symbol]) {
          prices[symbol] = parseFloat(data[symbol].price);
        }
      }

      io.emit("forex", prices);

    } catch (error) {
      console.log("❌ Error polling");
    }

  }, 600000 );

}