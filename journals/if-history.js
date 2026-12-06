/* CiteGlow 历年 IF / 发文量折线图（来源：科研通 ablesci，2026-12） */
(function () {
  var IF_HISTORY = {"journal-of-hydrology":{"2018":3.727,"2019":4.405,"2020":4.5,"2021":5.722,"2022":6.708,"2023":6.4,"2024":5.9,"2025":6.3,"2026":7.3},"catena":{"2018":3.256,"2019":3.851,"2020":4.333,"2021":5.198,"2022":6.367,"2023":6.2,"2024":5.4,"2025":5.7,"2026":6.6},"water-research":{"2018":7.051,"2019":7.913,"2020":9.13,"2021":11.236,"2022":13.4,"2023":12.8,"2024":11.4,"2025":12.4,"2026":12.8},"environmental-modelling-software":{"2018":4.177,"2019":4.552,"2020":4.807,"2021":5.288,"2022":5.471,"2023":4.9,"2024":4.8,"2025":4.6,"2026":5.2},"agricultural-water-management":{"2018":3.182,"2019":3.542,"2020":4.021,"2021":4.516,"2022":6.611,"2023":6.7,"2024":5.9,"2025":6.5,"2026":7.8},"international-soil-and-water-conservation-research":{"2020":3.77,"2021":6.027,"2022":7.481,"2023":6.4,"2024":7.3,"2025":7.3,"2026":8.3},"international-journal-of-sediment-research":{"2018":1.659,"2019":1.97,"2020":2.577,"2021":2.902,"2022":3.259,"2023":3.6,"2024":3.5,"2025":3.7,"2026":3.4},"journal-of-environmental-management":{"2019":4.005,"2020":4.865,"2021":5.647,"2022":6.789,"2023":8.91,"2024":8.7,"2025":8.4,"2026":9.2},"water-resources-management":{"2018":2.644,"2019":2.987,"2020":2.924,"2021":3.517,"2022":4.426,"2023":4.3,"2024":3.9,"2025":4.7,"2026":5.7},"journal-of-cleaner-production":{"2019":5.651,"2020":6.395,"2021":7.246,"2022":9.297,"2023":11.072,"2024":11.1,"2025":9.7,"2026":10.7},"land-degradation-development":{"2018":7.27,"2019":4.275,"2020":3.775,"2021":4.977,"2022":4.377,"2023":4.7,"2024":3.6,"2025":3.7,"2026":4.0},"hydrology-and-earth-system-sciences":{"2018":4.256,"2019":4.936,"2020":5.153,"2021":5.748,"2022":6.617,"2023":6.3,"2024":5.7,"2025":5.8,"2026":7.0},"journal-of-hydrodynamics":{"2018":1.563,"2019":1.855,"2020":2.265,"2021":2.59,"2022":2.983,"2023":2.5,"2024":3.4,"2025":3.5,"2026":4.0},"hydrological-processes":{"2018":3.181,"2019":3.189,"2020":3.256,"2021":3.565,"2022":3.784,"2023":3.2,"2024":2.8,"2025":2.9,"2026":3.1},"journal-of-flood-risk-management":{"2019":2.483,"2020":3.24,"2021":3.066,"2022":3.884,"2023":4.005,"2024":4.1,"2025":3.5,"2026":3.7},"journal-of-hydraulic-engineering":{"2020":2.08,"2021":2.206,"2022":2.817,"2023":2.4,"2024":2.1,"2025":2.8,"2026":2.7},"geomorphology":{"2018":3.308,"2019":3.681,"2020":3.819,"2021":4.139,"2022":4.406,"2023":3.9,"2024":3.1,"2025":3.3,"2026":3.2},"earth-science-informatics":{"2019":1.628,"2020":1.525,"2021":1.45,"2022":2.878,"2023":2.705,"2024":2.8,"2025":2.7,"2026":4.2}};
  var PUB_HISTORY = {"journal-of-hydrology":{"2015":799,"2016":788,"2017":768,"2018":885,"2019":1134,"2020":1327,"2021":1331,"2022":1516,"2023":1408,"2024":1832,"2025":2015,"2026":1803},"catena":{"2015":302,"2016":409,"2017":356,"2018":501,"2019":497,"2020":610,"2021":789,"2022":811,"2023":770,"2024":809,"2025":965,"2026":966},"water-research":{"2015":691,"2016":878,"2017":894,"2018":890,"2019":1050,"2020":1198,"2021":1060,"2022":1341,"2023":1370,"2024":1808,"2025":2022,"2026":1953},"environmental-modelling-software":{"2015":265,"2016":267,"2017":257,"2018":275,"2019":226,"2020":245,"2021":255,"2022":243,"2023":241,"2024":282,"2025":448,"2026":342},"agricultural-water-management":{"2015":307,"2016":353,"2017":282,"2018":478,"2019":511,"2020":587,"2021":602,"2022":612,"2023":486,"2024":594,"2025":794,"2026":860},"international-soil-and-water-conservation-research":{"2015":35,"2016":42,"2017":46,"2018":46,"2019":40,"2020":69,"2021":69,"2022":69,"2023":80,"2024":42,"2025":110,"2026":103},"international-journal-of-sediment-research":{"2015":62,"2016":42,"2017":63,"2018":65,"2019":50,"2020":96,"2021":56,"2022":75,"2023":61,"2024":85,"2025":90,"2026":53},"journal-of-environmental-management":{"2015":642,"2016":903,"2017":989,"2018":1359,"2019":1581,"2020":1689,"2021":2340,"2022":2565,"2023":2607,"2024":3833,"2025":4384,"2026":2942},"water-resources-management":{"2015":309,"2016":346,"2017":317,"2018":301,"2019":274,"2020":280,"2021":305,"2022":371,"2023":298,"2024":360,"2025":319,"2026":544},"journal-of-cleaner-production":{"2015":1523,"2016":2238,"2017":2990,"2018":3708,"2019":4528,"2020":5516,"2021":4107,"2022":4953,"2023":4555,"2024":4131,"2025":2742,"2026":2625},"land-degradation-development":{"2015":125,"2016":180,"2017":208,"2018":382,"2019":267,"2020":370,"2021":328,"2022":423,"2023":464,"2024":453,"2025":682,"2026":577},"hydrology-and-earth-system-sciences":{"2015":293,"2016":1916,"2017":2295,"2018":2127,"2019":1893,"2020":2014,"2021":1980,"2022":1608,"2023":1020,"2024":1024,"2025":561,"2026":336},"journal-of-hydrodynamics":{"2015":113,"2016":115,"2017":120,"2018":172,"2019":94,"2020":83,"2021":110,"2022":90,"2023":89,"2024":89,"2025":87,"2026":82},"hydrological-processes":{"2015":368,"2016":363,"2017":352,"2018":372,"2019":331,"2020":392,"2021":435,"2022":351,"2023":284,"2024":330,"2025":364,"2026":435},"journal-of-flood-risk-management":{"2015":95,"2016":61,"2017":55,"2018":92,"2019":79,"2020":97,"2021":96,"2022":101,"2023":91,"2024":94,"2025":181,"2026":110},"journal-of-hydraulic-engineering":{"2015":130,"2016":167,"2017":144,"2018":153,"2019":123,"2020":160,"2021":114,"2022":84,"2023":93,"2024":94,"2025":105,"2026":98},"geomorphology":{"2015":461,"2016":421,"2017":424,"2018":376,"2019":371,"2020":407,"2021":368,"2022":301,"2023":300,"2024":392,"2025":397,"2026":372},"earth-science-informatics":{"2015":48,"2016":39,"2017":46,"2018":42,"2019":59,"2020":119,"2021":175,"2022":188,"2023":281,"2024":419,"2025":435,"2026":260}};

  var path = location.pathname.replace(/\/+$/, '');
  var slug = (path.split('/').pop() || '').replace(/\.html$/i, '');
  if (!slug || slug === 'index' || slug === 'journals' || slug === 'template') return;
  var ifYears = IF_HISTORY[slug];
  var pubYears = PUB_HISTORY[slug];
  if (!ifYears && !pubYears) return;

  function lineChart(years, stroke, fill, fmt) {
    if (!years) return '';
    var keys = Object.keys(years).map(Number).sort(function(a,b){return a-b;});
    if (keys.length < 2) return '';
    var vals = keys.map(function(y){ return years[y]; });
    var max = Math.max.apply(null, vals);
    var min = Math.min.apply(null, vals);
    var pad = (max - min) * 0.15 || 0.5;
    var lo = min - pad, hi = max + pad;
    var W = 720, H = 220, PL = 48, PR = 16, PT = 18, PB = 36;
    var iw = W - PL - PR, ih = H - PT - PB;
    var n = keys.length;
    function X(i){ return PL + (n===1 ? iw/2 : i * iw / (n-1)); }
    function Y(v){ return PT + ih - (v - lo) / (hi - lo) * ih; }
    var pts = keys.map(function(y,i){ return [X(i), Y(years[y])]; });
    var d = pts.map(function(p,i){ return (i? 'L':'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
    var area = d + ' L' + X(n-1).toFixed(1) + ' ' + (PT+ih).toFixed(1) + ' L' + X(0).toFixed(1) + ' ' + (PT+ih).toFixed(1) + ' Z';
    var grid = '';
    for (var g=0; g<=4; g++){
      var yy = PT + ih * g / 4;
      var val = hi - (hi - lo) * g / 4;
      var lab = fmt(val);
      grid += '<line x1="'+PL+'" y1="'+yy.toFixed(1)+'" x2="'+(W-PR)+'" y2="'+yy.toFixed(1)+'" stroke="rgba(148,163,184,.25)" stroke-width="1"/>';
      grid += '<text x="'+(PL-8)+'" y="'+(yy+4).toFixed(1)+'" text-anchor="end" font-size="11" fill="#94a3b8">'+lab+'</text>';
    }
    var labels = keys.map(function(y,i){
      return '<text x="'+X(i).toFixed(1)+'" y="'+(H-10)+'" text-anchor="middle" font-size="11" fill="#94a3b8">'+y+'</text>';
    }).join('');
    var dots = keys.map(function(y,i){
      return '<circle cx="'+X(i).toFixed(1)+'" cy="'+Y(years[y]).toFixed(1)+'" r="3.5" fill="'+stroke+'" stroke="#fff" stroke-width="1.5"><title>'+y+': '+fmt(years[y])+'</title></circle>' +
        '<text x="'+X(i).toFixed(1)+'" y="'+(Y(years[y])-10).toFixed(1)+'" text-anchor="middle" font-size="10" font-weight="600" fill="'+stroke+'">'+fmt(years[y])+'</text>';
    }).join('');
    return '<svg viewBox="0 0 '+W+' '+H+'" class="if-svg" preserveAspectRatio="xMidYMid meet">' +
      grid +
      '<path d="'+area+'" fill="'+fill+'"/>' +
      '<path d="'+d+'" fill="none" stroke="'+stroke+'" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>' +
      dots + labels +
    '</svg>';
  }

  var parts = [];
  parts.push('<div class="c-block if-hist" id="if-history">');
  parts.push('<h4>📈 历年影响因子</h4>');
  if (ifYears) {
    var ys = Object.keys(ifYears).map(Number).sort(function(a,b){return a-b;});
    var latest = ys[ys.length-1];
    parts.push('<p style="margin:0 0 8px;font-size:.85rem;color:var(--dim)">当前 <strong style="color:var(--pri2)">' + ifYears[latest] + '</strong>（' + latest + '）· 数据：科研通</p>');
    parts.push(lineChart(ifYears, '#6366f1', 'rgba(99,102,241,.12)', function(v){ return v; }));
  }
  if (pubYears) {
    parts.push('<h4 style="margin-top:24px">📚 历年发文量</h4>');
    parts.push('<p style="margin:0 0 8px;font-size:.85rem;color:var(--dim)">年度发文规模，供判断录用容量</p>');
    parts.push(lineChart(pubYears, '#059669', 'rgba(5,150,105,.12)', function(v){ return v; }));
  }
  parts.push('</div>');
  var html = parts.join('');

  var style = document.createElement('style');
  style.textContent = [
    '.if-hist{margin-top:12px}',
    '.if-svg{width:100%;height:auto;display:block;margin:6px 0 4px}'
  ].join('\n');
  document.head.appendChild(style);

  var overview = document.getElementById('overview');
  if (overview) {
    overview.insertAdjacentHTML('beforeend', html);
  } else {
    var main = document.querySelector('.j-main');
    if (main) main.insertAdjacentHTML('afterbegin', html);
    else {
      var footer = document.querySelector('.j-footer, footer');
      if (footer) footer.insertAdjacentHTML('beforebegin', html);
    }
  }
})();
