(function (root) {
  'use strict';
  function init(doc) {
    var button = doc.getElementById('action-btn');
    var message = doc.getElementById('message');
    var count = 0;
    button.addEventListener('click', function () {
      count += 1;
      message.textContent = 'Button clicked ' + count + (count === 1 ? ' time' : ' times');
    });
    return { getCount: function () { return count; } };
  }
  if (typeof module !== 'undefined' && module.exports) { module.exports = { init: init }; }
  if (typeof document !== 'undefined') { init(document); }
})(this);
