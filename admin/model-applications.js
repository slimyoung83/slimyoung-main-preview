(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const store = window.SYModelStore;
  const date = new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });
  let records = [];
  let selected = null;
  let onlyNew = false;
  let saving = false;
  let request = 0;

  function element(tag, text, className) {
    const node = document.createElement(tag);
    node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function show(record) {
    selected = record;
    for (const button of $('records').children) {
      button.setAttribute('aria-current', String(button.dataset.ref === record?.id));
    }
    $('application').hidden = !record;
    $('empty').hidden = Boolean(record);
    if (!record) {
      $('empty-title').textContent = onlyNew ? '미확인 신청서가 없어요' : '신청서 미리보기';
      $('empty-note').textContent = onlyNew
        ? '전체를 누르면 확인한 신청서도 볼 수 있어요.'
        : '신청 화면에서 체험 신청서를 작성하면 이곳에서 확인할 수 있어요.';
      return;
    }
    $('ref').textContent = record.id;
    $('alias').textContent = record.alias;
    $('created').textContent = date.format(record.created) + ' (한국 시간)';
    $('areas').textContent = record.areas.join(', ') || '선택하지 않음';
    $('exposure').textContent = record.exposure;
    $('phone').textContent = record.phone || '이전 양식 · 미수집';
    $('sns').textContent = record.sns?.join(' · ') || '미입력';
    $('photos').textContent = record.photos + '장';
    $('message').textContent = record.message || '작성한 내용이 없어요.';
    $('mark').textContent = record.checked ? '미확인으로' : '확인 완료';
    $('mark').classList.toggle('read', record.checked);
  }

  function render() {
    const waiting = records.filter(record => !record.checked);
    const visible = onlyNew ? waiting : records;
    $('count').textContent = records.length;
    $('pending').textContent = waiting.length;
    $('all').setAttribute('aria-pressed', String(!onlyNew));
    $('new').setAttribute('aria-pressed', String(onlyNew));
    $('list-note').hidden = visible.length > 0;
    $('list-note').textContent = onlyNew ? '미확인 신청서가 없어요.' : '아직 작성한 신청서가 없어요.';

    const list = $('records');
    const previous = list.contains(document.activeElement) ? document.activeElement.dataset.ref : null;
    const next = visible.find(record => record.id === selected?.id) || visible[0] || null;
    const buttons = visible.map(record => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'entry';
      button.dataset.ref = record.id;
      button.setAttribute('aria-controls', 'application');
      const time = element('time', date.format(record.created));
      time.dateTime = new Date(record.created).toISOString();
      button.append(
        element('strong', record.alias),
        element('span', record.checked ? '확인함' : '미확인', record.checked ? 'state read' : 'state'),
        element('span', record.areas.join(' · ') || '선택한 부위 없음', 'summary'),
        time
      );
      button.addEventListener('click', () => {
        show(record);
        $('status').textContent = record.alias + ' 신청서를 선택했습니다.';
      });
      return button;
    });
    list.replaceChildren(...buttons);
    show(next);
    if (previous) {
      const target = buttons.find(button => button.dataset.ref === previous)
        || buttons.find(button => button.dataset.ref === next?.id) || $('all');
      target.focus();
    }
  }

  function problem(text) {
    $('error-text').textContent = text;
    $('error').hidden = false;
  }

  async function refresh() {
    const version = ++request;
    try {
      const data = await store.list();
      if (version !== request) return;
      records = data;
      render();
      $('error').hidden = true;
    } catch {
      if (version !== request) return;
      $('list-note').hidden = true;
      problem('이 브라우저에서 신청서를 불러오지 못했어요. 사이트 저장 권한을 확인해 주세요.');
    }
  }

  $('mark').addEventListener('click', async () => {
    if (!selected || saving) return;
    saving = true;
    $('mark').disabled = true;
    const record = selected;
    try {
      await store.mark(record.id, !record.checked);
      $('status').textContent = record.alias + (record.checked
        ? ' 신청서를 미확인으로 변경했습니다.' : ' 신청서를 확인했습니다.');
      await refresh();
      if (!selected) $('all').focus();
    } catch {
      problem('확인 상태를 저장하지 못했어요. 신청서를 다시 불러온 뒤 시도해 주세요.');
    } finally {
      saving = false;
      $('mark').disabled = false;
    }
  });
  for (const id of ['all', 'new']) {
    $(id).addEventListener('click', () => {
      onlyNew = id === 'new';
      render();
      $('records').scrollTop = 0;
      const current = $('records').querySelector('[aria-current=true]');
      if (current) $('records').scrollTop = current.getBoundingClientRect().top - $('records').getBoundingClientRect().top;
    });
  }
  $('retry').addEventListener('click', refresh);
  window.addEventListener('pageshow', event => {
    if (event.persisted) refresh();
  });
  if (store) store.listen(refresh);
  refresh();
})();
