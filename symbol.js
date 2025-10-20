module.exports = class BaseSymbol {
  constructor(symbolData) {
    (this.basis = ""),
      (this.digits = 0),
      (this.symbol_description = ""),
      (this.symbol_id = 0),
      (this.symbol_path = ""),
      (this.path_list = []),
      (this.path_category_list = []),
      (this.path_category = ""),
      (this.trade_symbol = ""),
      (this.trade_calc_mode = 0),
      (this.sector = 0),
      (this.trade_symbol = symbolData[0] ?? this.trade_symbol),
      (this.symbol_description = symbolData[1] ?? this.symbol_description),
      (this.digits = symbolData[2] ?? this.digits),
      (this.symbol_id = symbolData[3] ?? this.symbol_id),
      this.setPath(symbolData[4] ?? this.symbol_path),
      (this.trade_calc_mode = symbolData[5] ?? this.trade_calc_mode),
      (this.basis = symbolData[6] ?? this.basis),
      (this.sector = symbolData[7] ?? this.sector);
  }
  setPath(t = "") {
    (this.symbol_path = t),
      (this.path_list = this.symbol_path.split("\\")),
      (this.path_category_list = this.path_list.slice(
        0,
        this.path_list.length - 1
      )),
      (this.path_category = this.path_category_list.join("\\"));
  }
  updatePrice(priceData) {
    this.bid = priceData.bid /= Math.pow(10, this.digits);
    this.ask = priceData.ask /= Math.pow(10, this.digits);
  }
};
