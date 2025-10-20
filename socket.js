import { WebSocket } from "ws";
import MT5API from "./api.js";
import { parse, seriesSize } from "./utils.js";
import props from "./props.js";
import pako from "pako";
import Symbol from "./symbol.js";

class MT5 {
  constructor(credentials) {
    this.socket = null;
    this.api = new MT5API(undefined, credentials);
    this.url = this.api.serverUrl;
    this.isConnected = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectInterval = 5000; // 5 seconds
    this.symbols = new Map();
    this.firstmessage = true;
  }

  connect() {
    this.socket = new WebSocket(this.url, {
      headers: {
        Host: "mt5demo.icmarkets.com",
        Connection: "Upgrade",
        Pragma: "no-cache",
        "Cache-Control": "no-cache",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36",
        Upgrade: "websocket",
        Origin: "https://mt5demo.icmarkets.com",
        "Sec-WebSocket-Version": "13",
        "Accept-Encoding": "gzip, deflate, br, zstd",
        "Accept-Language": "en-US,en;q=0.9",
        "Sec-WebSocket-Extensions":
          "permessage-deflate; client_max_window_bits",
      },
      rejectUnauthorized: false,
    });
    this.socket.binaryType = "arraybuffer";
    this.socket.onopen = this.onopen.bind(this);
    this.socket.onmessage = this.onmessage.bind(this);
    this.socket.onerror = this.onerror.bind(this);
    this.socket.onclose = this.onclose.bind(this);
  }

  async onopen() {
    console.log("Connected to the server");
    await this.api.loadKeys();
    this.send(this.api.init(0, new Uint8Array(64)));
  }

  async onmessage(message) {
    let msg = await this.api.decrypt(message.data.slice(8));
    const data = new DataView(msg);
    const opCode = data.getUint16(2, true);
    const messageCode = data.getUint8(4, true);
    const messageBody = msg.slice(5);
    switch (opCode) {
      case 0: // start auth
        await this.api.importMainKey(messageBody.slice(66));
        this.send(
          this.api.init(this.api.op_codes.login, this.api.getLoginMessage())
        );
        break;
      case 3:
        const parsedAccountResponse = parse(
          messageBody,
          props.account_response
        );
        console.log(parsedAccountResponse);
        break;
      case 9: {
        const types = [];
        const messageLength = new DataView(messageBody).getUint32(0, true);
        const typesSize = seriesSize(props.types_response);
        let offset = 4;
        for (let i = 0; i < messageLength; i++) {
          types.push({
            group_name: parse(messageBody, props.types_response, offset)[0],
          });
          offset += typesSize;
        }
        this.send(this.api.init(this.api.op_codes.get_symbols));
        break;
      }
      case 34: {
        const ungzip = pako.ungzip(new Uint8Array(messageBody.slice(4))).buffer;

        const messageLength = new DataView(ungzip).getUint32(0, true);
        const symbolsSize = seriesSize(props.symbols_response);
        let offset = 4;
        for (let i = 0; i < messageLength; i++) {
          const symbol = new Symbol(
            parse(ungzip, props.symbols_response, offset)
          );
          this.symbols.set(symbol.symbol_id, symbol);
          offset += symbolsSize;
        }
        this.subscribeAllSymbols();
        break;
      }
      case 8:
        this.handlePriceUpdate(messageBody);
      case 28: // receive auth response
        const parsed = parse(messageBody, props.auth_response);
        //console.log(toHex(parsed[0]), parsed[1] ?? 0);
        break;
      case 15:
        if (new DataView(messageBody).getUint32(0, true) === 0) {
          console.log("Authorised successfully");
          this.send(this.api.init(this.api.op_codes.get_account));
          this.send(this.api.init(this.api.op_codes.get_types));
        }
        break;
      default:
        console.log("Unknown operation:", opCode);
    }
  }

  subscribeAllSymbols() {
    const symbolIds = Array.from(this.symbols.keys());
    const subscribeMessage = Uint32Array.from(
      [symbolIds.length].concat(symbolIds)
    ).buffer;
    this.send(this.api.init(this.api.op_codes.subscribe, subscribeMessage));
  }

  handlePriceUpdate(messageBody) {
    const messageLength = Math.floor(
      messageBody.byteLength / seriesSize(props.price_update_response)
    );
    for (let i = 0; i < messageLength; i++) {
      const priceUpdateData = parse(
        messageBody,
        props.price_update_response,
        i * seriesSize(props.price_update_response)
      );
      const priceUpdates = {
        symbol_id: priceUpdateData[0],
        tick_time: 1e3 * priceUpdateData[1],
        fields: priceUpdateData[2],
        bid: priceUpdateData[3],
        ask: priceUpdateData[4],
        last: priceUpdateData[5],
        tick_volume: priceUpdateData[6],
        time_ms_delta: priceUpdateData[7],
        flags: priceUpdateData[8],
        tick_time_ms: 1e3 * priceUpdateData[1] + priceUpdateData[7],
      };
      const symbol = this.symbols.get(priceUpdates.symbol_id);
      symbol.updatePrice(priceUpdates);
      console.log(symbol.trade_symbol, priceUpdates.bid, priceUpdates.ask);
    }
  }

  onerror(error) {
    console.log("Error:", error);
  }

  onclose(event) {
    console.log("Connection closed:", event);
  }

  onerror(error) {
    console.error("Connection error:", error);
  }

  disconnect() {
    if (this.socket) {
      this.socket.close();
      this.socket = null;
      this.isConnected = false;
    }
  }

  async send(buf) {
    if (!this.socket && this.socket.readyState === WebSocket.OPEN) return;
    buf = await this.api.encrypt(buf);

    const offsetByteLength = 8; // extra memory to store message length
    const msgLength = buf.byteLength || 0;

    var dataAlias = new Uint8Array(offsetByteLength + msgLength);
    dataAlias.set(new Uint8Array(buf), offsetByteLength);
    dataAlias = dataAlias.buffer;

    const data = new DataView(dataAlias);
    data.setUint32(0, msgLength, true);
    data.setUint32(4, 1, true);

    this.socket.send(data.buffer);
  }

  getSocketState() {
    return this.socket ? this.socket.readyState : WebSocket.CLOSED;
  }
}

const credentials = {
  username: "",
  password: "",
  server: "ICMarketsSC-Demo",
};

new MT5(credentials).connect();
