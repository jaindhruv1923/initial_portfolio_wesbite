/* keeps the full-size link in step with the page shown in a dashboard viewer */
(function(){document.querySelectorAll('.dash').forEach(function(box){
  var a=box.querySelector('.stage a');if(!a)return;
  box.querySelectorAll('.tabs button').forEach(function(b){b.addEventListener('click',function(){a.href=b.dataset.src})});
})})();
