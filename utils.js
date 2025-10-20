// these functions are inside a file called x3nSc-Sn.js which is dynamically loaded from the website

function throwIncorrectType(t, e) {
  return `incorrect type ${t}, expected ${e}`;
}

function parse(t, e, i = 0) {
  const s = [],
    r = new DataView(t);
  return (
    e.forEach((e, o) => {
      if (i >= t.byteLength) return;
      let a = 0;
      switch (e.propType) {
        case 1:
          (a = r.getInt8(i)), (i += 1);
          break;
        case 2:
          (a = r.getInt16(i, !0)), (i += 2);
          break;
        case 3:
          (a = r.getInt32(i, !0)), (i += 4);
          break;
        case 4:
          (a = r.getUint8(i)), (i += 1);
          break;
        case 5:
          (a = r.getUint16(i, !0)), (i += 2);
          break;
        case 6:
          (a = r.getUint32(i, !0)), (i += 4);
          break;
        case 7:
          (a = r.getFloat32(i, !0)), (i += 4);
          break;
        case 8:
          (a = r.getFloat64(i, !0)), (i += 8);
          break;
        case 9:
          (a = (function (t, e = 0) {
            const i = new Uint8Array(t);
            let s = 0;
            for (let r = 7; r >= 0; r--) s = 256 * s + i[e + r];
            return (s = Math.floor(s / 1e4) - 116444736e5), s;
          })(t, i)),
            (i += 8);
          break;
        case 10:
          (a = xc(t, i, e.propLength)), e.propLength && (i += e.propLength);
          break;
        case 11:
          (a = (function (t, e = 0, i = 0) {
            if (!t) return "";
            const s = new DataView(t);
            let r = "";
            for (let o = e, a = e + i; o < a; o += 2) {
              const t = s.getUint16(o, !0);
              if (0 === t) break;
              r += String.fromCharCode(t);
            }
            return r;
          })(t, i, e.propLength)),
            (null == e ? void 0 : e.propLength) && (i += e.propLength);
          break;
        case 12:
          if (e.propLength || e.propLengthType) {
            if (e.propLengthType)
              switch (e.propLengthType) {
                case 4:
                  (e.propLength = r.getUint8(i)), (i += 1);
                  break;
                case 5:
                  (e.propLength = r.getUint16(i, !0)), (i += 2);
                  break;
                case 6:
                  (e.propLength = r.getUint32(i, !0)), (i += 4);
              }
            if (!e.propLength) return;
            (a = t.slice(i, i + e.propLength)),
              e.parser && a instanceof ArrayBuffer && (a = e.parser(a)),
              (i += e.propLength);
          }
          break;
        case 17:
          (a = r.getBigInt64(i, !0)), (i += 8);
          break;
        case 18:
          (a = r.getBigUint64(i, !0)), (i += 8);
      }
      s[o] = a;
    }),
    s
  );
}

function seriesSize(t) {
  let e = 0;
  return (
    t.forEach((t) => {
      var i, s;
      switch (t.propType) {
        case 1:
        case 4:
          e += 1;
          break;
        case 2:
        case 5:
          e += 2;
          break;
        case 3:
        case 6:
        case 7:
          e += 4;
          break;
        case 8:
        case 9:
        case 17:
        case 18:
          e += 8;
          break;
        case 10:
          t.propLength
            ? (e += t.propLength)
            : "string" == typeof t.propValue && (e += t.propValue.length);
          break;
        case 11:
          if (t.propLength) e += t.propLength;
          else {
            if ("string" != typeof t.propValue) {
              const e = throwIncorrectType(typeof t.propValue, "string");
              throw new Error(e);
            }
            e += 2 * t.propValue.length;
          }
          break;
        case 12:
          if (t.propLength) e += t.propLength;
          else {
            if (
              (null == (i = t.propValue) ? void 0 : i.constructor) !==
              ArrayBuffer
            ) {
              const e = throwIncorrectType(typeof t.propValue, "ArrayBuffer");
              throw new Error(e);
            }
            e +=
              t.propLength ||
              (null == (s = t.propValue) ? void 0 : s.byteLength) ||
              0;
          }
      }
    }),
    e
  );
}

function serializeCredentials(t) {
  function Wc(t, e = "", i = 0) {
    if (!t) return;
    const s = new DataView(t);
    for (let r = 0, o = e.length; r < o; r++)
      s.setInt8(i, e.charCodeAt(r)), (i += 1);
  }
  function Pc(t) {
    let e = 0;
    return (
      t.forEach((t) => {
        var i, s;
        switch (t.propType) {
          case 1:
          case 4:
            e += 1;
            break;
          case 2:
          case 5:
            e += 2;
            break;
          case 3:
          case 6:
          case 7:
            e += 4;
            break;
          case 8:
          case 9:
          case 17:
          case 18:
            e += 8;
            break;
          case 10:
            t.propLength
              ? (e += t.propLength)
              : "string" == typeof t.propValue && (e += t.propValue.length);
            break;
          case 11:
            if (t.propLength) e += t.propLength;
            else {
              if ("string" != typeof t.propValue) {
                const e = throwIncorrectType(typeof t.propValue, "string");
                throw new Error(e);
              }
              e += 2 * t.propValue.length;
            }
            break;
          case 12:
            if (t.propLength) e += t.propLength;
            else {
              if (
                (null == (i = t.propValue) ? void 0 : i.constructor) !==
                ArrayBuffer
              ) {
                const e = throwIncorrectType(typeof t.propValue, "ArrayBuffer");
                throw new Error(e);
              }
              e +=
                t.propLength ||
                (null == (s = t.propValue) ? void 0 : s.byteLength) ||
                0;
            }
        }
      }),
      e
    );
  }

  function serialize(t) {
    if (!t.length) return null;
    const e = new ArrayBuffer(
        Pc(
          t.map((t) => ({
            propType: t[0],
            propValue: t[1],
            propLength: t[2],
            propLengthType: t[3],
          }))
        )
      ),
      i = new Uint8Array(e),
      s = new DataView(e);
    let r = 0;
    return (
      t.forEach((t) => {
        var o;
        switch (t[0]) {
          case 1:
            if ("number" != typeof t[1]) {
              const e = throwIncorrectType(typeof t[1], "number");
              throw new Error(e);
            }
            s.setInt8(r, t[1]), (r += 1);
            break;
          case 2:
            if ("number" != typeof t[1]) {
              const e = throwIncorrectType(typeof t[1], "number");
              throw new Error(e);
            }
            s.setInt16(r, t[1], !0), (r += 2);
            break;
          case 3:
            if ("number" != typeof t[1]) {
              const e = throwIncorrectType(typeof t[1], "number");
              throw new Error(e);
            }
            s.setInt32(r, t[1], !0), (r += 4);
            break;
          case 17:
            if ("bigint" != typeof t[1]) {
              const e = throwIncorrectType(typeof t[1], "bigint");
              throw new Error(e);
            }
            s.setBigInt64(r, t[1], !0), (r += 8);
            break;
          case 4:
            if ("number" != typeof t[1]) {
              const e = throwIncorrectType(typeof t[1], "number");
              throw new Error(e);
            }
            s.setUint8(r, t[1]), (r += 1);
            break;
          case 5:
            if ("number" != typeof t[1]) {
              const e = throwIncorrectType(typeof t[1], "number");
              throw new Error(e);
            }
            s.setUint16(r, t[1], !0), (r += 2);
            break;
          case 6:
            if ("number" != typeof t[1]) {
              const e = throwIncorrectType(typeof t[1], "number");
              throw new Error(e);
            }
            s.setUint32(r, t[1], !0), (r += 4);
            break;
          case 18:
            if ("bigint" != typeof t[1]) {
              const e = throwIncorrectType(typeof t[1], "bigint");
              throw new Error(e);
            }
            s.setBigUint64(r, t[1], !0), (r += 8);
            break;
          case 7:
            if ("number" != typeof t[1]) {
              const e = throwIncorrectType(typeof t[1], "number");
              throw new Error(e);
            }
            s.setFloat32(r, t[1], !0), (r += 4);
            break;
          case 8:
            if ("number" != typeof t[1]) {
              const e = throwIncorrectType(typeof t[1], "number");
              id;
              throw new Error(e);
            }
            s.setFloat64(r, t[1], !0), (r += 8);
            break;
          case 9:
            if ("number" != typeof t[1]) {
              const e = throwIncorrectType(typeof t[1], "number");
              throw new Error(e);
            }
            !(function (t, e, i) {
              if (!t) return;
              const s = new DataView(t);
              let r = 1e4 * (i + 116444736e5);
              for (let o = 0; o < 8; o++) s.setInt8(e + o, r % 256), (r /= 256);
            })(e, r, t[1]),
              (r += 8);
            break;
          case 10:
            if ("string" != typeof t[1]) {
              const e = throwIncorrectType(typeof t[1], "string");
              throw new Error(e);
            }
            Wc(e, t[1], r), (r += t[2] || t[1].length);
            break;
          case 11:
            if ("string" != typeof t[1]) {
              const e = throwIncorrectType(typeof t[1], "string");
              throw new Error(e);
            }
            !(function (t, e = "", i = 0) {
              if (!t) return;
              const s = new DataView(t);
              for (let r = 0, o = e.length; r < o; r++)
                s.setInt16(i, e.charCodeAt(r), !0), (i += 2);
            })(e, t[1], r),
              (r += t[2] || 2 * t[1].length);
            break;
          case 12:
            if ((null == (o = t[1]) ? void 0 : o.constructor) !== ArrayBuffer) {
              const e = throwIncorrectType(typeof t[1], "ArrayBuffer");
              throw new Error(e);
            }
            i.set(new Uint8Array(t[1]), r), (r += t[1].byteLength);
        }
      }),
      e
    );
  }

  return serialize(t);
}

function toHex(t) {
  return Array.from(new Uint8Array(t))
    .map((t) => t.toString(16).padStart(2, "0"))
    .join("");
}

module.exports = {
  parse,
  seriesSize,
  serializeCredentials,
  toHex,
};
