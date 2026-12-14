/**
 * JSON adapter for a future React client. The web app runs as the deployer
 * so cashiers do not receive access to the spreadsheet. Identity is the
 * Google ID token in the body, never an email or employee id.
 */

function doGet(e) {
  rhEnterWebRequest_();
  if (e && e.parameter && e.parameter.view === 'balance') return rhCustomerBalancePage_();
  return rhJsonResponse_({
    ok: true,
    service: 'restoring-hope-gift-cards',
    money_unit: RH_MONEY_UNIT,
    blank_batch_limit: RH_BLANK_BATCH_LIMIT
  });
}

function doPost(e) {
  rhEnterWebRequest_();
  try {
    if (!e || !e.postData || typeof e.postData.contents !== 'string') {
      return rhJsonResponse_({ ok: false, code: 'VALIDATION', message: 'Expected a JSON body' });
    }
    if (e.postData.contents.length > 100000) {
      return rhJsonResponse_({ ok: false, code: 'VALIDATION', message: 'Request is too large' });
    }
    var body = JSON.parse(e.postData.contents);
    if (!body || typeof body !== 'object' || Object.prototype.toString.call(body) === '[object Array]') {
      return rhJsonResponse_({ ok: false, code: 'VALIDATION', message: 'Expected a JSON object' });
    }
    if (typeof body.action !== 'string') {
      return rhJsonResponse_({ ok: false, code: 'VALIDATION', message: 'Expected an action' });
    }
    var handler = rhWebHandlers_()[body.action];
    if (!handler) return rhJsonResponse_({ ok: false, code: 'VALIDATION', message: 'Unknown action' });
    return rhJsonResponse_({ ok: true, result: handler(body) });
  } catch (err) {
    return rhJsonResponse_({
      ok: false,
      code: err && err.code ? err.code : 'INTERNAL',
      message: rhPublicErrorMessage_(err)
    });
  }
}

function rhWebHandlers_() {
  return {
    getSession: getSession,
    createLocation: createLocation,
    listLocations: listLocations,
    createEmployee: createEmployee,
    listEmployees: listEmployees,
    updateEmployeeAccess: updateEmployeeAccess,
    createGiftCard: createGiftCard,
    createBlankGiftCards: createBlankGiftCards,
    activateGiftCard: activateGiftCard,
    cancelGiftCard: cancelGiftCard,
    getGiftCardById: getGiftCardById,
    listGiftCards: listGiftCards,
    getGiftCardByQRToken: getGiftCardByQRToken,
    checkGiftCardBalance: checkGiftCardBalance,
    lookupGiftCardBalance: lookupGiftCardBalance,
    redeemGiftCard: redeemGiftCard,
    reloadGiftCard: reloadGiftCard,
    refundGiftCardTransaction: refundGiftCardTransaction,
    voidGiftCardTransaction: voidGiftCardTransaction,
    adjustGiftCardBalance: adjustGiftCardBalance,
    suspendGiftCard: suspendGiftCard,
    reinstateGiftCard: reinstateGiftCard,
    clearGiftCardCustomerName: clearGiftCardCustomerName,
    getTransactionHistory: getTransactionHistory,
    getLocationTransactions: getLocationTransactions,
    getOutstandingGiftCardBalance: getOutstandingGiftCardBalance,
    getGiftCardSalesReport: getGiftCardSalesReport,
    getGiftCardRedemptionReport: getGiftCardRedemptionReport,
    detectBalanceMismatches: detectBalanceMismatches,
    repairUnambiguousPendingTransactions: repairUnambiguousPendingTransactions,
    restoreCardBalanceFromLedger: restoreCardBalanceFromLedger
  };
}

function rhCustomerBalancePage_() {
  var page = HtmlService.createHtmlOutput(rhCustomerBalanceHtml_());
  page.setTitle('Restoring Hope gift card balance');
  return page;
}

function rhCustomerBalanceHtml_() {
  return [
    '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<title>Restoring Hope gift card balance</title>',
    '<style>',
    'body{margin:0;min-height:100vh;background:#13293d;color:#f6f3ea;font-family:Georgia,serif;}',
    'main{width:min(32rem,calc(100% - 32px));margin:48px auto;background:#f6f3ea;color:#1c1915;border-radius:28px;padding:28px;}',
    'h1{font-size:2.4rem;line-height:1;margin:0 0 12px;}',
    'p{line-height:1.4;}',
    'label{display:grid;gap:6px;font-weight:700;}',
    'input{font:inherit;padding:12px 14px;border:1px solid #cfc6b8;border-radius:12px;}',
    'button{margin-top:16px;border:0;border-radius:999px;padding:14px 18px;background:#1f6b4a;color:#f6f3ea;font:inherit;font-weight:700;}',
    '.balance{font-size:4.5rem;line-height:.9;margin:18px 0 0;}',
    '.error{color:#8d2b2b;}',
    '</style></head><body><main>',
    '<p>Restoring Hope</p><h1>Check a balance</h1>',
    '<p>Enter the number printed on the card. This page cannot change a gift card.</p>',
    '<form id="balance-form"><label>Card number<input id="card-number" autocomplete="off" inputmode="text" placeholder="RH-ABCD-EFGH-JKLM"></label>',
    '<button type="submit">Check balance</button></form>',
    '<p id="result"></p>',
    '<script>',
    'document.getElementById("balance-form").addEventListener("submit", function (event) {',
    'event.preventDefault();',
    'var raw = document.getElementById("card-number").value.toUpperCase().replace(/[^A-Z0-9]/g, "");',
    'var body = raw.indexOf("RH") === 0 ? raw.slice(2) : raw;',
    'var cardNumber = "RH-" + [body.slice(0, 4), body.slice(4, 8), body.slice(8, 12)].join("-");',
    'var result = document.getElementById("result");',
    'result.className = "";',
    'result.textContent = "Checking…";',
    'google.script.run.withSuccessHandler(function (card) {',
    'var words = {ACTIVE:"Ready to use",DEPLETED:"Nothing left on this card.",SUSPENDED:"This card cannot be used right now. Ask the store for help.",PENDING:"This card has not been activated.",CANCELLED:"This card is no longer valid."};',
    'var dollars = Math.floor(Math.abs(card.current_balance) / 100);',
    'var pennies = Math.abs(card.current_balance) % 100;',
    'var money = (card.current_balance < 0 ? "-$" : "$") + dollars + "." + (pennies < 10 ? "0" : "") + pennies;',
    'result.textContent = money + " — " + (words[card.status] || "Balance") + " — " + card.card_number;',
    '}).withFailureHandler(function (error) {',
    'result.className = "error";',
    'result.textContent = (error && error.message) || "We could not find that gift card.";',
    '}).lookupGiftCardBalance({cardNumber: cardNumber});',
    '});',
    '</script></main></body></html>'
  ].join('');
}

function rhJsonResponse_(payload) {
  var output = ContentService.createTextOutput(JSON.stringify(payload));
  output.setMimeType(ContentService.MimeType.JSON);
  return output;
}

function rhPublicErrorMessage_(err) {
  if (!err || !err.code || err.code === 'INTERNAL') return 'The operation could not be completed';
  var message = String(err.message || '');
  if (!message || message.length > 300) return 'The operation could not be completed';
  if (message.indexOf('test.') !== -1 || message.indexOf('eyJ') !== -1) {
    return 'The operation could not be completed';
  }
  return message;
}
