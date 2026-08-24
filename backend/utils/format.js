function formatMoney(value) {
  return Number(value || 0).toFixed(2);
}

module.exports = { formatMoney };
