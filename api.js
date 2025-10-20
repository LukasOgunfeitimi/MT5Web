const { subtle } = require("crypto").webcrypto;
const { serializeCredentials } = require("./utils.js");

// seeds
const pE = "13ef13b2b76dd8:5795gdcfb2fdc1ge85bf768f54773d22fff996e3ge75g5:75";

class MT5API {
  servers = {
    "ICMarketsSC-MT5": "wss://mt5web.icmarkets.com/terminal",
    "ICMarketsSC-MT5-2": "wss://mt502web.icmarkets.com/terminal",
    "ICMarketsSC-MT5-4": "wss://mt504web.icmarkets.com/terminal",
    "ICMarketsSC-Demo": "wss://mt5demo.icmarkets.com/terminal",
  };
  constructor(user_info, credentials) {
    this.user_info = user_info;
    this.username = credentials.username;
    this.password = credentials.password;
    this.server = credentials.server;
    this.algo = {
      name: "AES-CBC",
      iv: new Uint8Array(16),
    };
    this.cipher = {
      name: "AES-CBC",
    };
    this.op_codes = {
      init: 0,
      login: 28,
      ping: 51,
      get_account: 3,
      get_types: 9,
      get_symbols: 34,
      subscribe: 7,
    };
    this.encryption_keys = {
      first: null, // 2,222,2,161,166,92,199,148,104,79,203,234,30,203,15,215,74,230,87,228,54,98,193,30,238,136,93,47,214,79,73,100
      main: null, // recieve from fetch()
    };
    this.is_authed = false;
  }
  get serverUrl() {
    return this.servers[this.server];
  }
  async loadKeys() {
    this.encryption_keys.first = await subtle.importKey(
      "raw",
      this.hexToBuffer(this.createKey(pE)),
      this.cipher,
      true,
      ["encrypt", "decrypt"]
    );
  }

  async importMainKey(buffer) {
    this.encryption_keys.main = await subtle.importKey(
      "raw",
      buffer,
      this.cipher,
      true,
      ["encrypt", "decrypt"]
    );
    this.is_authed = true;
  }
  async getUniqueId() {
    async function Fc() {
      const { navigator: t } = window,
        e = t.language || "",
        i = window.screen,
        s = [
          t.platform,
          window.devicePixelRatio,
          e,
          i
            ? `${Math.max(i.width, i.height)}x${Math.min(i.width, i.height)}`
            : "",
          Nc(),
        ].join(";"),
        r = new TextEncoder().encode(s);
      (qc = (await crypto.subtle.digest("SHA-1", r)).slice(0, 16)),
        Dc.log("initCID", s, qc);
    }
  }

  //Ze()
  init(op, data) {
    let bufAlias = new Uint8Array(4 + 0);
    if (data) {
      bufAlias = new Uint8Array(4 + data.byteLength);
      bufAlias.set(new Uint8Array(data), 4);
    }

    const buffer = new DataView(bufAlias.buffer);
    buffer.setUint8(0, Math.floor(0xff * Math.random()), true);
    buffer.setUint8(1, Math.floor(0xff * Math.random()), true);
    buffer.setUint8(2, op, true);
    return buffer.buffer;
  }
  //Xf()
  createKey(key) {
    let result = [];

    for (let index = 0; index < key.length; index++) {
      let charCode = key.charCodeAt(index);

      if (charCode === 28) {
        result.push("&");
      } else if (charCode === 23) {
        result.push("!");
      } else {
        result.push(String.fromCharCode(charCode - 1));
      }
    }

    return result.join("");
  }
  //ad()
  hexToBuffer(key) {
    let result = [];
    let halfLength = key.length / 2;

    for (let index = 0; index < halfLength; index++) {
      let hexSubstring = key.substr(2 * index, 2);

      if (hexSubstring) {
        result.push(Number("0x" + hexSubstring));
      }
    }

    return new Uint8Array(result).buffer;
  }

  getLoginMessage() {
    return serializeCredentials([
      [6, 0],
      [11, this.password, 64],
      [11, "", 128], // otp (t.otp || "").substring(0, 64)
      [12, this.hexToBuffer("67068786ddd67fb402e56d865f299372"), 16], // this.getUniqueId()
      [11, "", 64], // new URLSearchParams(window.self.location.search).get("utm_campaign")
      [11, "www.icmarkets.com", 64], // new URLSearchParams(window.self.location.search).get("utm_source")
      [18, 0n],
      [11, "", 128],
      [6, 26], // Math.min(t.url ? t.url.length : 0, 128)
      [11, "webtrader-sc.icmarkets.com", 256], // (t.url || "").substring(0, 128)
      [18, BigInt(this.username)],
      [12, new ArrayBuffer(160), 160],
      [18, 0n],
    ]);
  }

  hexString(e) {
    let t = "";
    for (let o = 0, r = e.length; o < r; o++)
      t += e.charCodeAt(o).toString(16).padStart(2, "0");
    return t;
  }

  async encrypt(message) {
    return await subtle.encrypt(
      this.algo,
      this.is_authed ? this.encryption_keys.main : this.encryption_keys.first,
      message
    );
  }
  async decrypt(message) {
    return await subtle.decrypt(
      this.algo,
      this.is_authed ? this.encryption_keys.main : this.encryption_keys.first,
      message
    );
  }
}

module.exports = MT5API;
