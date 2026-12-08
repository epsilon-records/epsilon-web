/* Theme switch (shared 0114): light unless the visitor chooses otherwise. The choice is kept in
   this browser's localStorage under "theme", and only once the visitor picks one. Loaded in <head>
   without defer so the stored choice applies before first paint. */
(function () {
  var KEY = 'theme';
  var root = document.documentElement;
  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function apply(value) {
    if (value === 'dark' || value === 'system') root.setAttribute('data-theme', value);
    else root.removeAttribute('data-theme');
  }
  var current = read();
  if (current !== 'dark' && current !== 'system') current = 'light';
  apply(current);
  document.addEventListener('DOMContentLoaded', function () {
    var host = document.querySelector('[data-theme-switch]');
    if (!host) return;
    var set = document.createElement('fieldset');
    set.className = 'theme-switch';
    var legend = document.createElement('legend');
    legend.textContent = 'Theme';
    set.appendChild(legend);
    [['light', 'Light'], ['dark', 'Dark'], ['system', 'System']].forEach(function (pair) {
      var label = document.createElement('label');
      var input = document.createElement('input');
      input.type = 'radio';
      input.name = 'theme';
      input.value = pair[0];
      input.checked = pair[0] === current;
      input.addEventListener('change', function () {
        current = pair[0];
        apply(current);
        try { localStorage.setItem(KEY, current); } catch (e) { /* private mode: applies for this page only */ }
      });
      var text = document.createElement('span');
      text.textContent = pair[1];
      label.appendChild(input);
      label.appendChild(text);
      set.appendChild(label);
    });
    host.appendChild(set);
  });
})();
