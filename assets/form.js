/* 問い合わせフォーム（法人：/corporate/、学生：/contact/）
   学生用は <form data-kind="student">。送信先は window.CHINICHI_STUDENT_ENDPOINT、項目名は web-lead の統一形式。
   送信先 window.CHINICHI_LEAD_ENDPOINT が空なら送らない。
   成功と出すのは、POST の応答が次をすべて満たすときだけ。
   - HTTP ステータスが 200 以上 300 未満
   - 本文が空、または JSON として読める
   - JSON オブジェクトなら ok / success が false ではない
   通信失敗、2xx 以外、HTML、壊れた JSON、明示的な失敗は「届いていない」。
   そのときは入力を残し、ボタンを戻して再送できる。送信中の連打は無視する。
   応答の項目名はこのリポジトリに仕様が無い。受付URLも空のままにする。
   window.CHINICHI_TICKET_ENDPOINT があれば、入力を始めた時点で使い捨ての受付票を受け取り、
   送信時に ticket として添える（自動送信による偽の問い合わせを見分けるため）。
   受付票が取れなくても送信は止めない。 */
(function (root) {
  var COPY = {
    unconfiguredLead: "送信できませんでした。受付先が未設定のため、内容は届いていません。入力内容はこの画面に残しています。お手数ですが、法人窓口 ",
    unconfiguredTail: " までお電話ください。",
    phoneLabel: "03-6205-9570",
    phoneHref: "tel:0362059570",
    network: "送信できませんでした。通信できなかったため、内容は届いていません。入力内容は残しています。時間をおいて、もう一度お試しください。",
    rejected: "送信できませんでした。受付側が受け付けなかったため、内容は届いていません。入力内容は残しています。時間をおいて、もう一度お試しください。",
    pending: "送信しています。完了までお待ちください。",
    unconfiguredStudent: "送信できませんでした。受付先が未設定のため、内容は届いていません。入力内容はこの画面に残しています。お手数ですが、入塾相談 ",
    studentPhoneLabel: "080-4340-9963",
    studentPhoneHref: "tel:08043409963",
    needContact: "電話番号、メールアドレス、WeChat ID のうち、少なくとも1つを入力してください。",
    refusedLead: "送信できませんでした。",
    refusedTail: "。入力内容は残しています。"
  };

  var TICKET_WAIT_MS = 4000;
  var TICKET_MAX_AGE_MS = 6 * 60 * 60 * 1000;

  function isInquiryEndpointConfigured(endpoint) {
    return typeof endpoint === "string" && endpoint.trim() !== "";
  }

  function interpretInquiryResponse(status, contentType, bodyText) {
    var code = Number(status);
    if (!isFinite(code) || code < 200 || code >= 300) {
      return { ok: false, reason: "http" };
    }
    var text = bodyText == null ? "" : String(bodyText).replace(/^\s+|\s+$/g, "");
    if (text === "") return { ok: true, reason: "empty" };

    var type = String(contentType || "").toLowerCase();
    var jsonType = type.indexOf("application/json") !== -1 || type.indexOf("+json") !== -1;
    var looksJson = jsonType || text.charAt(0) === "{" || text.charAt(0) === "[";
    if (!looksJson) return { ok: false, reason: "not-json" };

    var data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      return { ok: false, reason: "invalid-json" };
    }
    if (data && typeof data === "object" && !Array.isArray(data)) {
      if (data.ok === false || data.success === false) {
        return { ok: false, reason: "explicit-failure" };
      }
    }
    return { ok: true, reason: "accepted" };
  }

  function bindInquiryForm(doc, env) {
    env = env || root;
    var form = doc.getElementById("lead-form");
    if (!form) return null;
    var student = form.getAttribute("data-kind") === "student";
    var done = doc.getElementById("form-done");
    var statusEl = doc.getElementById("form-status");
    if (!statusEl) {
      statusEl = doc.createElement("div");
      statusEl.id = "form-status";
      statusEl.className = "form-status";
      statusEl.setAttribute("role", "alert");
      statusEl.setAttribute("aria-live", "assertive");
      statusEl.setAttribute("aria-atomic", "true");
      statusEl.tabIndex = -1;
      statusEl.hidden = true;
      form.appendChild(statusEl);
    }
    if (!statusEl.getAttribute("role")) statusEl.setAttribute("role", "alert");
    if (!statusEl.getAttribute("aria-live")) statusEl.setAttribute("aria-live", "assertive");
    if (!statusEl.getAttribute("aria-atomic")) statusEl.setAttribute("aria-atomic", "true");
    if (statusEl.tabIndex !== -1) statusEl.tabIndex = -1;

    var submitting = false;
    var accepted = false;

    function val(name) {
      var el = form.querySelector('[name="' + name + '"]');
      return el && el.value ? String(el.value).replace(/^\s+|\s+$/g, "") : "";
    }

    // 全角の英数字・記号を半角にし、空白を除く
    function half(name) {
      var s = val(name);
      return (s.normalize ? s.normalize("NFKC") : s).replace(/[ー−―‐–—]/g, "-").replace(/\s+/g, "");
    }

    function studentData() {
      var agree = form.querySelector('[name="consent"]');
      return {
        site: "chinichi-edu",
        lang: "ja",
        page: (env.location && env.location.pathname) || "",
        name: val("name"),
        phone: half("tel"),
        email: half("email"),
        wechat: half("wechat"),
        interest: val("interest"),
        campus: val("campus"),
        message: val("message"),
        consent: !!(agree && agree.checked)
      };
    }

    function setBusy(busy) {
      var btn = form.querySelector('button[type="submit"]');
      if (!btn) return;
      btn.disabled = busy;
      btn.setAttribute("aria-busy", busy ? "true" : "false");
    }

    function showStatus(kind, text) {
      statusEl.hidden = false;
      statusEl.className = "form-status " + (kind === "pending" ? "is-pending" : "is-error");
      if (kind === "unconfigured") {
        if (typeof statusEl.replaceChildren === "function") statusEl.replaceChildren();
        else statusEl.textContent = "";
        statusEl.appendChild(doc.createTextNode(student ? COPY.unconfiguredStudent : COPY.unconfiguredLead));
        var link = doc.createElement("a");
        link.setAttribute("href", student ? COPY.studentPhoneHref : COPY.phoneHref);
        link.textContent = student ? COPY.studentPhoneLabel : COPY.phoneLabel;
        statusEl.appendChild(link);
        statusEl.appendChild(doc.createTextNode(COPY.unconfiguredTail));
      } else if (kind === "network") {
        statusEl.textContent = COPY.network;
      } else if (kind === "pending") {
        statusEl.textContent = COPY.pending;
      } else if (kind === "message") {
        statusEl.textContent = text;
      } else {
        statusEl.textContent = COPY.rejected;
      }
    }

    function showDone() {
      accepted = true;
      statusEl.hidden = true;
      statusEl.className = "form-status";
      statusEl.textContent = "";
      form.style.display = "none";
      if (!done) return;
      done.style.display = "block";
      if (typeof done.setAttribute === "function") done.setAttribute("aria-hidden", "false");
    }

    function release() {
      if (accepted) return;
      submitting = false;
      setBusy(false);
    }

    var ticket = null;
    var ticketAt = 0;

    function requestTicket() {
      if (ticket && Date.now() - ticketAt < TICKET_MAX_AGE_MS) return ticket;
      ticketAt = Date.now();
      var got;
      try {
        got = env.fetch(String(env.CHINICHI_TICKET_ENDPOINT).replace(/^\s+|\s+$/g, "")).then(function (res) {
          return res && res.status === 200 ? res.text() : "{}";
        }).then(function (text) {
          var t = JSON.parse(text).t;
          return typeof t === "string" ? t : "";
        }).catch(function () { return ""; });
      } catch (e) {
        got = Promise.resolve("");
      }
      var timer;
      var limit = new Promise(function (resolve) { timer = setTimeout(function () { resolve(""); }, TICKET_WAIT_MS); });
      var current = Promise.race([got, limit]).then(function (t) {
        clearTimeout(timer);
        if (!t && ticket === current) ticket = null;
        return t;
      });
      ticket = current;
      return current;
    }

    function ticketEnabled() {
      return isInquiryEndpointConfigured(env.CHINICHI_TICKET_ENDPOINT) && typeof env.fetch === "function";
    }

    form.addEventListener("focusin", function () {
      if (ticketEnabled() && !accepted) requestTicket();
    });

    form.addEventListener("submit", function (e) {
      if (e && typeof e.preventDefault === "function") e.preventDefault();
      if (submitting) return;

      var trap = form.querySelector('[name="company_url"]');
      if (trap && trap.value) return;

      var data = student ? studentData() : {
        source: "website-corporate",
        page: (env.location && env.location.pathname) || "",
        company: val("company"),
        dept: val("dept"),
        name: val("name"),
        email: val("email"),
        tel: val("tel"),
        topic: val("topic"),
        message: val("message")
      };

      if (student && !data.phone && !data.email && !data.wechat) {
        showStatus("message", COPY.needContact);
        var tel = form.querySelector('[name="tel"]');
        if (tel && typeof tel.focus === "function") tel.focus();
        return;
      }

      var endpoint = student ? env.CHINICHI_STUDENT_ENDPOINT : env.CHINICHI_LEAD_ENDPOINT;
      if (!isInquiryEndpointConfigured(endpoint)) {
        showStatus("unconfigured");
        return;
      }

      submitting = true;
      setBusy(true);
      showStatus("pending");

      var fetchFn = env.fetch;
      if (typeof fetchFn !== "function") {
        showStatus("network");
        release();
        return;
      }

      function post() {
        return env.fetch(String(endpoint).replace(/^\s+|\s+$/g, ""), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
          },
          body: JSON.stringify(data)
        });
      }

      // 受付票は1回限り。送るたびに取り直す
      var sent = ticketEnabled() ? requestTicket().then(function (t) {
        ticket = null;
        if (t) data.ticket = t;
        return post();
      }) : post();

      sent.then(function (res) {
        var read = res && typeof res.text === "function" ? res.text() : Promise.resolve("");
        return Promise.resolve(read).then(function (text) {
          return {
            status: res.status,
            contentType: res.headers && res.headers.get ? res.headers.get("content-type") : "",
            text: text
          };
        }, function () {
          return { status: res.status, contentType: "", text: null, unreadable: true };
        });
      }).then(function (result) {
        if (result.unreadable || result.text == null) {
          showStatus("rejected");
          return;
        }
        var verdict = interpretInquiryResponse(result.status, result.contentType, result.text);
        if (verdict.ok) {
          showDone();
          return;
        }
        // 学生用の受付口は、直してほしい項目を日本語で返す（400／429）
        var why = "";
        if (student && (result.status === 400 || result.status === 429)) {
          try { why = JSON.parse(result.text).error; } catch (e) { why = ""; }
        }
        if (typeof why === "string" && why) showStatus("message", COPY.refusedLead + why.replace(/。$/, "") + COPY.refusedTail);
        else showStatus("rejected");
      }).catch(function () {
        showStatus("network");
      }).then(release);
    });

    return { form: form, statusEl: statusEl, done: done };
  }

  if (typeof document !== "undefined" && root.document) {
    var start = function () { bindInquiryForm(document, root); };
    if (document.readyState !== "loading") start();
    else document.addEventListener("DOMContentLoaded", start);
  }

  var api = {
    COPY: COPY,
    isInquiryEndpointConfigured: isInquiryEndpointConfigured,
    interpretInquiryResponse: interpretInquiryResponse,
    bindInquiryForm: bindInquiryForm
  };
  root.ChinichiInquiry = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
