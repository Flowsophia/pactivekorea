/* Pactive Korea main-page inquiry form.
   Static site (GitHub Pages) -> FormSubmit relays each submission to the inbox below.
   To switch providers, replace ENDPOINT and adapt the payload. */
(function () {
  var form = document.getElementById('inqForm');
  if (!form) return;

  var statusEl = document.getElementById('inqStatus');
  var isKo = (document.documentElement.lang || 'ko').toLowerCase().indexOf('ko') === 0;
  var INBOX = 'innovation' + '@' + 'pactivekorea.com';
  var ENDPOINT = 'https://formsubmit.co/' + INBOX;

  var T = isKo ? {
    need: '필수 항목(이름, 이메일, 문의 내용)과 개인정보 동의를 확인해 주세요.',
    badEmail: '이메일 주소 형식을 확인해 주세요.',
    sending: '보내는 중…',
    queued: '문의 전송 요청을 완료했습니다. 접수 내용은 innovation 메일함에서 확인합니다.',
    optional: '드물게 프로그램 오류로 메일이 도착하지 않을 수 있습니다. 더 확실하게 전달하려면 아래 버튼으로 이메일 앱에서도 보내 주세요. (선택사항)',
    optionalButton: '이메일 앱으로도 보내기',
    sent: '문의가 접수되었습니다. 담당자가 확인 후 영업일 기준 2~3일 안에 답변드리겠습니다.',
    failed: '자동 전송이 원활하지 않습니다. 아래 내용을 복사해 이메일로 보내주시면 바로 처리하겠습니다.',
    openMail: '이메일 앱으로 보내기',
    copy: '내용 복사',
    copied: '복사됨',
    subject: '[팩티브코리아 문의]'
  } : {
    need: 'Please fill in your name, e-mail and message, and tick the privacy consent.',
    badEmail: 'Please check the e-mail address.',
    sending: 'Sending…',
    queued: 'Your inquiry has been submitted. Submitted details can be checked in the innovation mailbox.',
    optional: 'On rare occasions, a program error may prevent the e-mail from arriving. For extra assurance, you can also send it through your e-mail app using the button below. (Optional)',
    optionalButton: 'Also send in e-mail app',
    sent: 'Thank you. Your inquiry has been received and our team will reply within two to three business days.',
    failed: 'The automatic delivery did not go through. Please copy the message below and send it by e-mail instead.',
    openMail: 'Open in e-mail app',
    copy: 'Copy message',
    copied: 'Copied',
    subject: '[Pactive Korea inquiry]'
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function show(html, kind) {
    if (!statusEl) return;
    statusEl.innerHTML = html;
    statusEl.className = 'inq-status show' + (kind ? ' ' + kind : '');
    statusEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function bindCopy(text, btn) {
    if (!btn) return;
    btn.addEventListener('click', function () {
      function done() {
        var old = btn.textContent;
        btn.textContent = T.copied;
        setTimeout(function () { btn.textContent = old; }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, done);
      } else {
        var ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
        done();
      }
    });
  }

  function completed(subject, body) {
    var mailto = 'mailto:' + INBOX + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    show(esc(T.queued) +
      '<div class="inq-optional"><p>' + esc(T.optional) + '</p>' +
      '<div class="btns"><a class="inq-mail" href="' + mailto + '">' + esc(T.optionalButton) + '</a>' +
      '<button type="button" class="inq-copy">' + esc(T.copy) + '</button></div></div>', 'ok');
    bindCopy(subject + '\n\n' + body, statusEl.querySelector('.inq-copy'));
  }

  function fallback(subject, body, delayed) {
    var mailto = 'mailto:' + INBOX + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    show(esc(T.failed) +
      '<div class="btns"><a class="inq-mail" href="' + mailto + '">' + esc(T.openMail) + '</a>' +
      '<button type="button" class="inq-copy">' + esc(T.copy) + '</button></div>' +
      '<pre>' + esc(subject + '\n\n' + body) + '</pre>', 'err');
    bindCopy(subject + '\n\n' + body, statusEl.querySelector('.inq-copy'));
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (form.inqPending || form.inqCompleted) return; // Never submit twice.

    var data = new FormData(form);
    var get = function (k) { return String(data.get(k) || '').trim(); };
    if (get('_honey')) return; // bot trap

    var name = get('name');
    var email = get('email');
    var message = get('message');
    var consent = data.get('consent');
    if (!name || !email || !message || !consent) { show(esc(T.need), 'err'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { show(esc(T.badEmail), 'err'); return; }

    var type = get('type') || '-';
    var phone = get('phone') ? (get('cc') + ' ' + get('phone')) : '-';
    var company = get('company') || '-';
    var replyLang = get('reply_lang') || (isKo ? '한국어' : 'English');
    var subject = T.subject + ' ' + type + ' — ' + name;
    var body = [
      (isKo ? '이름' : 'Name') + ': ' + name,
      (isKo ? '회사/소속' : 'Company') + ': ' + company,
      (isKo ? '이메일' : 'E-mail') + ': ' + email,
      (isKo ? '연락처' : 'Phone') + ': ' + phone,
      (isKo ? '문의 유형' : 'Inquiry type') + ': ' + type,
      (isKo ? '답변 언어' : 'Reply in') + ': ' + replyLang,
      '', message
    ].join('\n');

    var btn = form.querySelector('.inq-btn');
    var buttonLabel = btn ? btn.textContent : '';
    var frame = document.createElement('iframe');
    var deliveryForm = document.createElement('form');
    function finish(lockMs) {
      if (!form.inqPending) return false;
      form.inqPending = false;
      if (btn) { btn.disabled = false; btn.textContent = buttonLabel; }
      form.inqCompleted = true;
      window.setTimeout(function () { form.inqCompleted = false; }, lockMs || 0);
      return true;
    }

    frame.id = frame.name = 'inq-delivery-' + new Date().getTime();
    frame.title = '문의 전송 수신함';
    frame.setAttribute('aria-hidden', 'true');
    frame.setAttribute('tabindex', '-1');
    frame.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;border:0;';
    deliveryForm.method = 'POST';
    deliveryForm.action = ENDPOINT;
    deliveryForm.acceptCharset = 'UTF-8';
    deliveryForm.target = frame.name;
    deliveryForm.style.display = 'none';
    data.forEach(function (value, key) {
      if (key === '_honey') return;
      var field = document.createElement('input');
      field.type = 'hidden'; field.name = key; field.value = value;
      deliveryForm.appendChild(field);
    });
    [['_subject', subject], ['_template', 'table'], ['_captcha', 'false'], ['page', location.href], ['consent', 'yes']].forEach(function (entry) {
      var field = document.createElement('input');
      field.type = 'hidden'; field.name = entry[0]; field.value = entry[1];
      deliveryForm.appendChild(field);
    });

    form.inqPending = true;
    if (btn) btn.disabled = true;
    show(esc(T.sending), '');
    try {
      if (window.navigator.onLine === false) throw new Error('Offline');
      document.body.appendChild(frame);
      document.body.appendChild(deliveryForm);
      // Standard native POST: FormSubmit receives all fields without AJAX/CORS.
      // The hidden response cannot be reliably inspected cross-origin. Do not
      // wait for it, and never tell a visitor to send the same inquiry again.
      deliveryForm.submit();
    } catch (e) {
      if (finish()) fallback(subject, body);
      frame.remove(); deliveryForm.remove();
      return;
    }
    if (finish(1000)) {
      form.reset();
      completed(subject, body);
      frame.remove(); deliveryForm.remove();
      // Keep the same button locked briefly after clearing the fields.
      if (btn) btn.disabled = true;
      window.setTimeout(function () { if (btn) btn.disabled = false; }, 1000);
    }
  });
})();
