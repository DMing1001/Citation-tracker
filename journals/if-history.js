/* CiteGlow 历年影响因子（数据来源：科研通 ablesci，2026-12 整理） */
(function () {
  var IF_HISTORY = {"journal-of-hydrology":{"2018":3.727,"2019":4.405,"2020":4.5,"2021":5.722,"2022":6.708,"2023":6.4,"2024":5.9,"2025":6.3,"2026":7.3},"catena":{"2018":3.256,"2019":3.851,"2020":4.333,"2021":5.198,"2022":6.367,"2023":6.2,"2024":5.4,"2025":5.7,"2026":6.6},"water-research":{"2018":7.051,"2019":7.913,"2020":9.13,"2021":11.236,"2022":13.4,"2023":12.8,"2024":11.4,"2025":12.4,"2026":12.8},"environmental-modelling-software":{"2018":4.177,"2019":4.552,"2020":4.807,"2021":5.288,"2022":5.471,"2023":4.9,"2024":4.8,"2025":4.6,"2026":5.2},"agricultural-water-management":{"2018":3.182,"2019":3.542,"2020":4.021,"2021":4.516,"2022":6.611,"2023":6.7,"2024":5.9,"2025":6.5,"2026":7.8},"international-soil-and-water-conservation-research":{"2020":3.77,"2021":6.027,"2022":7.481,"2023":6.4,"2024":7.3,"2025":7.3,"2026":8.3},"international-journal-of-sediment-research":{"2018":1.659,"2019":1.97,"2020":2.577,"2021":2.902,"2022":3.259,"2023":3.6,"2024":3.5,"2025":3.7,"2026":3.4},"journal-of-environmental-management":{"2019":4.005,"2020":4.865,"2021":5.647,"2022":6.789,"2023":8.91,"2024":8.7,"2025":8.4,"2026":9.2},"water-resources-management":{"2018":2.644,"2019":2.987,"2020":2.924,"2021":3.517,"2022":4.426,"2023":4.3,"2024":3.9,"2025":4.7,"2026":5.7},"journal-of-cleaner-production":{"2019":5.651,"2020":6.395,"2021":7.246,"2022":9.297,"2023":11.072,"2024":11.1,"2025":9.7,"2026":10.7},"land-degradation-development":{"2018":7.27,"2019":4.275,"2020":3.775,"2021":4.977,"2022":4.377,"2023":4.7,"2024":3.6,"2025":3.7,"2026":4.0},"hydrology-and-earth-system-sciences":{"2018":4.256,"2019":4.936,"2020":5.153,"2021":5.748,"2022":6.617,"2023":6.3,"2024":5.7,"2025":5.8,"2026":7.0},"journal-of-hydrodynamics":{"2018":1.563,"2019":1.855,"2020":2.265,"2021":2.59,"2022":2.983,"2023":2.5,"2024":3.4,"2025":3.5,"2026":4.0},"hydrological-processes":{"2018":3.181,"2019":3.189,"2020":3.256,"2021":3.565,"2022":3.784,"2023":3.2,"2024":2.8,"2025":2.9,"2026":3.1},"journal-of-flood-risk-management":{"2019":2.483,"2020":3.24,"2021":3.066,"2022":3.884,"2023":4.005,"2024":4.1,"2025":3.5,"2026":3.7},"journal-of-hydraulic-engineering":{"2020":2.08,"2021":2.206,"2022":2.817,"2023":2.4,"2024":2.1,"2025":2.8,"2026":2.7},"geomorphology":{"2018":3.308,"2019":3.681,"2020":3.819,"2021":4.139,"2022":4.406,"2023":3.9,"2024":3.1,"2025":3.3,"2026":3.2},"earth-science-informatics":{"2019":1.628,"2020":1.525,"2021":1.45,"2022":2.878,"2023":2.705,"2024":2.8,"2025":2.7,"2026":4.2}};

  var path = location.pathname.replace(/\/+$/, '');
  var slug = path.split('/').pop() || '';
  if (!slug || slug === 'index.html' || slug === 'journals' || slug === 'template.html') return;
  var years = IF_HISTORY[slug];
  if (!years) return;

  var keys = Object.keys(years).map(Number).sort((a,b)=>a-b);
  if (!keys.length) return;
  var vals = keys.map(y => years[y]);
  var max = Math.max.apply(null, vals);
  var min = Math.min.apply(null, vals);
  var span = Math.max(max - min, 0.5);

  var rows = keys.map(function(y){
    var v = years[y];
    var h = Math.round(8 + (v - min) / span * 52);
    return '<div class="if-year"><div class="if-bar" style="height:' + h + 'px" title="' + y + ': ' + v + '"></div><div class="if-y">' + y + '</div><div class="if-v">' + v + '</div></div>';
  }).join('');

  var latestY = keys[keys.length-1];
  var html =
    '<div class="c-block if-hist" id="if-history">' +
      '<h4>📈 历年影响因子</h4>' +
      '<p style="margin:0 0 12px;font-size:.85rem;color:var(--dim)">当前显示 <strong style="color:var(--pri2)">' + years[latestY] + '</strong>（' + latestY + '，科研通整理）。JCR IF 每年 6 月更新，请以官方为准。</p>' +
      '<div class="if-chart">' + rows + '</div>' +
    '</div>';

  var overview = document.getElementById('overview');
  if (overview) {
    overview.insertAdjacentHTML('beforeend', html);
  } else {
    var main = document.querySelector('.j-main');
    if (main) main.insertAdjacentHTML('afterbegin', html);
  }

  var style = document.createElement('style');
  style.textContent = [
    '.if-hist{margin-top:12px}',
    '.if-chart{display:flex;align-items:flex-end;gap:10px;overflow-x:auto;padding:8px 2px 2px}',
    '.if-year{display:flex;flex-direction:column;align-items:center;min-width:42px;flex:1}',
    '.if-bar{width:100%;max-width:28px;border-radius:6px 6px 2px 2px;background:linear-gradient(180deg,var(--pri2),var(--pri));opacity:.85}',
    '.if-y{margin-top:8px;font-size:.72rem;color:var(--dim)}',
    '.if-v{margin-top:2px;font-size:.78rem;font-weight:700;color:var(--bright)}'
  ].join('\n');
  document.head.appendChild(style);
})();
