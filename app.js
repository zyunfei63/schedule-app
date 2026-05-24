(function() {
  const STORAGE_KEY = 'schedule_tasks';

  const input = document.getElementById('taskInput');
  const addBtn = document.getElementById('addBtn');
  const list = document.getElementById('taskList');
  const empty = document.getElementById('emptyState');
  const countEl = document.getElementById('taskCount');
  const dateTitle = document.getElementById('dateTitle');
  const weekdayEl = document.getElementById('weekday');

  let tasks = loadTasks();

  function loadTasks() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch { return []; }
  }

  function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  function updateDate() {
    const now = new Date();
    const m = now.getMonth() + 1;
    const d = now.getDate();
    const days = ['星期日','星期一','星期二','星期三','星期四','星期五','星期六'];
    dateTitle.textContent = m + '月' + d + '日';
    weekdayEl.textContent = days[now.getDay()] + ' · 我的日程';
  }

  function updateCount() {
    const active = tasks.filter(t => !t.completed).length;
    countEl.textContent = active === 0 ? '全部完成' : active + ' 项待办';
  }

  function render() {
    list.innerHTML = '';
    tasks.forEach((task, idx) => {
      const li = document.createElement('li');
      li.className = 'task-item' + (task.completed ? ' completed' : '');

      li.innerHTML = '<span class="circle"><svg width="12" height="10">'
        + '<path d="M1 5l3 3 7-7" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
        + '</svg></span>'
        + '<span class="task-text"></span>'
        + '<button class="delete-btn"><svg width="14" height="14" viewBox="0 0 14 14">'
        + '<path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>'
        + '</svg></button>';

      li.querySelector('.task-text').textContent = task.text;

      li.querySelector('.circle').addEventListener('click', e => {
        e.stopPropagation();
        tasks[idx].completed = !tasks[idx].completed;
        saveTasks();
        render();
      });

      li.querySelector('.delete-btn').addEventListener('click', e => {
        e.stopPropagation();
        tasks.splice(idx, 1);
        saveTasks();
        render();
      });

      list.appendChild(li);
    });

    empty.classList.toggle('visible', tasks.length === 0);
    updateCount();
  }

  function addTask() {
    const text = input.value.trim();
    if (!text) return;
    tasks.unshift({ text, completed: false, createdAt: Date.now() });
    saveTasks();
    input.value = '';
    input.focus();
    render();
  }

  addBtn.addEventListener('click', addTask);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') addTask();
  });

  /* 通知逻辑：每30分钟检查，锁屏/后台时弹提醒 */
  let reminderTimer = null;

  function notifyIfHidden() {
    const active = tasks.filter(t => !t.completed).length;
    if (active > 0 && document.hidden && Notification.permission === 'granted') {
      navigator.serviceWorker.ready.then(reg => {
        reg.showNotification('日程提醒', {
          body: '还有 ' + active + ' 项日程待完成',
          icon: 'icons/icon-192.png',
          tag: 'schedule-reminder',
          renotify: true
        });
      });
    }
    reminderTimer = setTimeout(notifyIfHidden, 30 * 60 * 1000);
  }

  function startReminders() {
    if (reminderTimer) clearTimeout(reminderTimer);
    if (Notification.permission === 'granted') {
      reminderTimer = setTimeout(notifyIfHidden, 30 * 60 * 1000);
    }
  }

  function requestNotification() {
    if (!('Notification' in window)) return;
    if (Notification.permission === 'default') {
      Notification.requestPermission().then(p => {
        if (p === 'granted') startReminders();
      });
    } else if (Notification.permission === 'granted') {
      startReminders();
    }
  }

  /* 注册 Service Worker */
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').then(() => {
      requestNotification();
    });
  }

  /* 首次使用引导 */
  function isStandalone() {
    return window.matchMedia('(display-mode: standalone)').matches
        || navigator.standalone
        || document.referrer.includes('android-app://');
  }

  if (!isStandalone() && !localStorage.getItem('schedule_install_hint')) {
    setTimeout(() => {
      if (!sessionStorage.getItem('schedule_hint_shown')) {
        sessionStorage.setItem('schedule_hint_shown', '1');
        alert('提示：在 Safari 中点击「分享」→「添加到主屏幕」，即可像原生 App 一样使用，锁屏也能收到通知。');
        localStorage.setItem('schedule_install_hint', '1');
      }
    }, 2000);
  }

  updateDate();
  render();
})();
