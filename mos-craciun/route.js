// Ruta lui Moș Crăciun.
// Regula: Moșul ajunge în fiecare oraș în jurul miezului nopții LOCALE (25 decembrie, ora 00:00).
// Format: [oraș, țară, latitudine, longitudine, fus orar în decembrie (ore față de UTC), (opțional) 1 = fix la 00:00]
// Ordinea din listă este ordinea zborului.
(function (root) {
  const STOPS = [
    // UTC+14
    ["Kiritimati", "Kiribati", 1.87, -157.36, 14],
    // UTC+13:45
    ["Waitangi (Insulele Chatham)", "Noua Zeelandă", -43.95, -176.56, 13.75],
    // UTC+13
    ["Apia", "Samoa", -13.83, -171.76, 13],
    ["Nuku'alofa", "Tonga", -21.14, -175.2, 13],
    ["Auckland", "Noua Zeelandă", -36.85, 174.76, 13],
    ["Wellington", "Noua Zeelandă", -41.29, 174.78, 13],
    ["Christchurch", "Noua Zeelandă", -43.53, 172.64, 13],
    ["Queenstown", "Noua Zeelandă", -45.03, 168.66, 13],
    ["Baza McMurdo", "Antarctica", -77.85, 166.67, 13],
    // UTC+12
    ["Kingston (Insula Norfolk)", "Australia", -29.05, 167.96, 12],
    ["Suva", "Fiji", -18.14, 178.44, 12],
    ["Funafuti", "Tuvalu", -8.52, 179.2, 12],
    ["Tarawa", "Kiribati", 1.33, 172.98, 12],
    ["Majuro", "Insulele Marshall", 7.09, 171.38, 12],
    ["Petropavlovsk-Kamceatski", "Rusia", 53.02, 158.65, 12],
    // UTC+11
    ["Magadan", "Rusia", 59.56, 150.8, 11],
    ["Honiara", "Insulele Solomon", -9.43, 159.95, 11],
    ["Port Vila", "Vanuatu", -17.73, 168.32, 11],
    ["Nouméa", "Noua Caledonie", -22.27, 166.46, 11],
    ["Sydney", "Australia", -33.87, 151.21, 11],
    ["Canberra", "Australia", -35.28, 149.13, 11],
    ["Melbourne", "Australia", -37.81, 144.96, 11],
    ["Hobart", "Australia", -42.88, 147.33, 11],
    // UTC+10:30
    ["Adelaide", "Australia", -34.93, 138.6, 10.5],
    // UTC+10
    ["Brisbane", "Australia", -27.47, 153.03, 10],
    ["Cairns", "Australia", -16.92, 145.77, 10],
    ["Port Moresby", "Papua Noua Guinee", -9.44, 147.18, 10],
    ["Hagåtña", "Guam", 13.48, 144.75, 10],
    ["Vladivostok", "Rusia", 43.12, 131.89, 10],
    // UTC+9:30
    ["Darwin", "Australia", -12.46, 130.84, 9.5],
    ["Alice Springs", "Australia", -23.7, 133.88, 9.5],
    // UTC+9
    ["Dili", "Timorul de Est", -8.56, 125.57, 9],
    ["Koror", "Palau", 7.34, 134.48, 9],
    ["Osaka", "Japonia", 34.69, 135.5, 9],
    ["Tokyo", "Japonia", 35.68, 139.69, 9],
    ["Sapporo", "Japonia", 43.06, 141.35, 9],
    ["Busan", "Coreea de Sud", 35.18, 129.08, 9],
    ["Seul", "Coreea de Sud", 37.57, 126.98, 9],
    ["Iakuțk", "Rusia", 62.03, 129.73, 9],
    // UTC+8
    ["Irkuțk", "Rusia", 52.29, 104.3, 8],
    ["Ulaanbaatar", "Mongolia", 47.89, 106.91, 8],
    ["Beijing", "China", 39.9, 116.41, 8],
    ["Shanghai", "China", 31.23, 121.47, 8],
    ["Taipei", "Taiwan", 25.03, 121.57, 8],
    ["Hong Kong", "China", 22.32, 114.17, 8],
    ["Manila", "Filipine", 14.6, 120.98, 8],
    ["Kuala Lumpur", "Malaezia", 3.14, 101.69, 8],
    ["Singapore", "Singapore", 1.35, 103.82, 8],
    ["Denpasar (Bali)", "Indonezia", -8.65, 115.22, 8],
    ["Perth", "Australia", -31.95, 115.86, 8],
    // UTC+7
    ["Jakarta", "Indonezia", -6.21, 106.85, 7],
    ["Ho Și Min", "Vietnam", 10.82, 106.63, 7],
    ["Phnom Penh", "Cambodgia", 11.56, 104.93, 7],
    ["Bangkok", "Thailanda", 13.76, 100.5, 7],
    ["Vientiane", "Laos", 17.97, 102.6, 7],
    ["Hanoi", "Vietnam", 21.03, 105.85, 7],
    ["Krasnoiarsk", "Rusia", 56.01, 92.87, 7],
    ["Novosibirsk", "Rusia", 55.03, 82.92, 7],
    // UTC+6:30
    ["Yangon", "Myanmar", 16.84, 96.17, 6.5],
    // UTC+6
    ["Dhaka", "Bangladesh", 23.81, 90.41, 6],
    ["Thimphu", "Bhutan", 27.47, 89.64, 6],
    ["Bișkek", "Kârgâzstan", 42.87, 74.59, 6],
    ["Omsk", "Rusia", 54.99, 73.37, 6],
    // UTC+5:45
    ["Kathmandu", "Nepal", 27.72, 85.32, 5.75],
    // UTC+5:30
    ["Kolkata", "India", 22.57, 88.36, 5.5],
    ["New Delhi", "India", 28.61, 77.21, 5.5],
    ["Mumbai", "India", 19.08, 72.88, 5.5],
    ["Bengaluru", "India", 12.97, 77.59, 5.5],
    ["Chennai", "India", 13.08, 80.27, 5.5],
    ["Colombo", "Sri Lanka", 6.93, 79.86, 5.5],
    // UTC+5
    ["Malé", "Maldive", 4.18, 73.51, 5],
    ["Karachi", "Pakistan", 24.86, 67.0, 5],
    ["Lahore", "Pakistan", 31.55, 74.34, 5],
    ["Islamabad", "Pakistan", 33.68, 73.05, 5],
    ["Dușanbe", "Tadjikistan", 38.56, 68.79, 5],
    ["Tașkent", "Uzbekistan", 41.3, 69.24, 5],
    ["Almatî", "Kazahstan", 43.24, 76.89, 5],
    ["Astana", "Kazahstan", 51.17, 71.43, 5],
    ["Ekaterinburg", "Rusia", 56.84, 60.6, 5],
    // UTC+4:30
    ["Kabul", "Afganistan", 34.53, 69.17, 4.5],
    // UTC+4
    ["Samara", "Rusia", 53.2, 50.15, 4],
    ["Baku", "Azerbaidjan", 40.41, 49.87, 4],
    ["Tbilisi", "Georgia", 41.72, 44.79, 4],
    ["Erevan", "Armenia", 40.18, 44.51, 4],
    ["Muscat", "Oman", 23.59, 58.41, 4],
    ["Dubai", "Emiratele Arabe Unite", 25.2, 55.27, 4],
    ["Abu Dhabi", "Emiratele Arabe Unite", 24.45, 54.38, 4],
    ["Victoria", "Seychelles", -4.62, 55.45, 4],
    ["Port Louis", "Mauritius", -20.16, 57.5, 4],
    ["Saint-Denis (Réunion)", "Franța", -20.88, 55.45, 4],
    // UTC+3:30
    ["Isfahan", "Iran", 32.65, 51.67, 3.5],
    ["Teheran", "Iran", 35.69, 51.39, 3.5],
    // UTC+3
    ["Bagdad", "Irak", 33.31, 44.36, 3],
    ["Kuweit", "Kuweit", 29.38, 47.99, 3],
    ["Manama", "Bahrain", 26.23, 50.59, 3],
    ["Doha", "Qatar", 25.29, 51.53, 3],
    ["Riad", "Arabia Saudită", 24.71, 46.68, 3],
    ["Sanaa", "Yemen", 15.37, 44.19, 3],
    ["Mogadiscio", "Somalia", 2.05, 45.32, 3],
    ["Antananarivo", "Madagascar", -18.88, 47.51, 3],
    ["Dar es Salaam", "Tanzania", -6.79, 39.21, 3],
    ["Nairobi", "Kenya", -1.29, 36.82, 3],
    ["Kampala", "Uganda", 0.35, 32.58, 3],
    ["Addis Abeba", "Etiopia", 9.03, 38.74, 3],
    ["Asmara", "Eritreea", 15.32, 38.93, 3],
    ["Amman", "Iordania", 31.95, 35.93, 3],
    ["Damasc", "Siria", 33.51, 36.28, 3],
    ["Ankara", "Turcia", 39.93, 32.86, 3],
    ["Istanbul", "Turcia", 41.01, 28.98, 3],
    ["Minsk", "Belarus", 53.9, 27.56, 3],
    ["Moscova", "Rusia", 55.76, 37.62, 3],
    ["Sankt Petersburg", "Rusia", 59.93, 30.36, 3],
    // UTC+2  (București = fix 00:00, ora României)
    ["Rovaniemi (Laponia)", "Finlanda", 66.5, 25.73, 2],
    ["Helsinki", "Finlanda", 60.17, 24.94, 2],
    ["Tallinn", "Estonia", 59.44, 24.75, 2],
    ["Riga", "Letonia", 56.95, 24.11, 2],
    ["Vilnius", "Lituania", 54.69, 25.28, 2],
    ["Kiev", "Ucraina", 50.45, 30.52, 2],
    ["Odesa", "Ucraina", 46.48, 30.72, 2],
    ["Chișinău", "Republica Moldova", 47.01, 28.86, 2],
    ["Iași", "România", 47.16, 27.59, 2],
    ["Constanța", "România", 44.18, 28.65, 2],
    ["București", "România", 44.43, 26.1, 2, 1],
    ["Brașov", "România", 45.66, 25.61, 2],
    ["Sibiu", "România", 45.79, 24.15, 2],
    ["Cluj-Napoca", "România", 46.77, 23.6, 2],
    ["Timișoara", "România", 45.75, 21.23, 2],
    ["Craiova", "România", 44.32, 23.8, 2],
    ["Sofia", "Bulgaria", 42.7, 23.32, 2],
    ["Atena", "Grecia", 37.98, 23.73, 2],
    ["Nicosia", "Cipru", 35.19, 33.38, 2],
    ["Beirut", "Liban", 33.89, 35.5, 2],
    ["Ierusalim", "Israel", 31.77, 35.21, 2],
    ["Cairo", "Egipt", 30.04, 31.24, 2],
    ["Khartoum", "Sudan", 15.5, 32.56, 2],
    ["Kigali", "Rwanda", -1.94, 30.06, 2],
    ["Lubumbashi", "RD Congo", -11.66, 27.48, 2],
    ["Lusaka", "Zambia", -15.39, 28.32, 2],
    ["Harare", "Zimbabwe", -17.83, 31.05, 2],
    ["Johannesburg", "Africa de Sud", -26.2, 28.05, 2],
    ["Windhoek", "Namibia", -22.56, 17.08, 2],
    ["Cape Town", "Africa de Sud", -33.92, 18.42, 2],
    // UTC+1
    ["Luanda", "Angola", -8.84, 13.23, 1],
    ["Kinshasa", "RD Congo", -4.44, 15.27, 1],
    ["Yaoundé", "Camerun", 3.87, 11.52, 1],
    ["Lagos", "Nigeria", 6.52, 3.38, 1],
    ["Casablanca", "Maroc", 33.57, -7.59, 1],
    ["Madrid", "Spania", 40.42, -3.7, 1],
    ["Barcelona", "Spania", 41.39, 2.17, 1],
    ["Alger", "Algeria", 36.75, 3.06, 1],
    ["Tunis", "Tunisia", 36.81, 10.18, 1],
    ["Roma", "Italia", 41.9, 12.5, 1],
    ["Zagreb", "Croația", 45.81, 15.98, 1],
    ["Belgrad", "Serbia", 44.79, 20.45, 1],
    ["Budapesta", "Ungaria", 47.5, 19.04, 1],
    ["Viena", "Austria", 48.21, 16.37, 1],
    ["Zürich", "Elveția", 47.38, 8.54, 1],
    ["Paris", "Franța", 48.86, 2.35, 1],
    ["Bruxelles", "Belgia", 50.85, 4.35, 1],
    ["Amsterdam", "Țările de Jos", 52.37, 4.9, 1],
    ["Berlin", "Germania", 52.52, 13.4, 1],
    ["Praga", "Cehia", 50.08, 14.44, 1],
    ["Varșovia", "Polonia", 52.23, 21.01, 1],
    ["Copenhaga", "Danemarca", 55.68, 12.57, 1],
    ["Stockholm", "Suedia", 59.33, 18.07, 1],
    ["Oslo", "Norvegia", 59.91, 10.75, 1],
    ["Longyearbyen (Svalbard)", "Norvegia", 78.22, 15.65, 1],
    // UTC+0
    ["Reykjavík", "Islanda", 64.15, -21.94, 0],
    ["Edinburgh", "Regatul Unit", 55.95, -3.19, 0],
    ["Londra", "Regatul Unit", 51.51, -0.13, 0],
    ["Dublin", "Irlanda", 53.35, -6.26, 0],
    ["Lisabona", "Portugalia", 38.72, -9.14, 0],
    ["Las Palmas (Insulele Canare)", "Spania", 28.12, -15.43, 0],
    ["Dakar", "Senegal", 14.72, -17.47, 0],
    ["Abidjan", "Coasta de Fildeș", 5.36, -4.0, 0],
    ["Accra", "Ghana", 5.6, -0.19, 0],
    ["Jamestown (Sfânta Elena)", "Regatul Unit", -15.93, -5.72, 0],
    // UTC-1
    ["Praia", "Capul Verde", 14.93, -23.51, -1],
    ["Ponta Delgada (Azore)", "Portugalia", 37.74, -25.67, -1],
    // UTC-2
    ["Nuuk", "Groenlanda", 64.18, -51.69, -2],
    ["Fernando de Noronha", "Brazilia", -3.85, -32.42, -2],
    ["Grytviken", "Georgia de Sud", -54.28, -36.51, -2],
    // UTC-3
    ["Stanley", "Insulele Falkland", -51.7, -57.85, -3],
    ["Santiago", "Chile", -33.45, -70.67, -3],
    ["Buenos Aires", "Argentina", -34.6, -58.38, -3],
    ["Montevideo", "Uruguay", -34.9, -56.16, -3],
    ["Asunción", "Paraguay", -25.26, -57.58, -3],
    ["São Paulo", "Brazilia", -23.55, -46.63, -3],
    ["Rio de Janeiro", "Brazilia", -22.91, -43.17, -3],
    ["Brasília", "Brazilia", -15.79, -47.88, -3],
    ["Salvador", "Brazilia", -12.97, -38.5, -3],
    ["Recife", "Brazilia", -8.05, -34.88, -3],
    ["Belém", "Brazilia", -1.46, -48.5, -3],
    // UTC-3:30
    ["St. John's", "Canada", 47.56, -52.71, -3.5],
    // UTC-4
    ["Halifax", "Canada", 44.65, -63.58, -4],
    ["San Juan", "Puerto Rico", 18.47, -66.11, -4],
    ["Santo Domingo", "Republica Dominicană", 18.49, -69.93, -4],
    ["Caracas", "Venezuela", 10.48, -66.9, -4],
    ["Manaus", "Brazilia", -3.12, -60.02, -4],
    ["La Paz", "Bolivia", -16.5, -68.15, -4],
    // UTC-5
    ["Lima", "Peru", -12.05, -77.04, -5],
    ["Quito", "Ecuador", -0.18, -78.47, -5],
    ["Bogotá", "Columbia", 4.71, -74.07, -5],
    ["Panama", "Panama", 8.98, -79.52, -5],
    ["Kingston", "Jamaica", 17.97, -76.79, -5],
    ["Havana", "Cuba", 23.11, -82.37, -5],
    ["Cancún", "Mexic", 21.16, -86.85, -5],
    ["Miami", "SUA", 25.76, -80.19, -5],
    ["Washington", "SUA", 38.91, -77.04, -5],
    ["New York", "SUA", 40.71, -74.01, -5],
    ["Boston", "SUA", 42.36, -71.06, -5],
    ["Montréal", "Canada", 45.5, -73.57, -5],
    ["Toronto", "Canada", 43.65, -79.38, -5],
    // UTC-6
    ["Winnipeg", "Canada", 49.9, -97.14, -6],
    ["Chicago", "SUA", 41.88, -87.63, -6],
    ["Dallas", "SUA", 32.78, -96.8, -6],
    ["Houston", "SUA", 29.76, -95.37, -6],
    ["Ciudad de México", "Mexic", 19.43, -99.13, -6],
    ["Guatemala", "Guatemala", 14.63, -90.51, -6],
    ["San Salvador", "El Salvador", 13.69, -89.22, -6],
    ["San José", "Costa Rica", 9.93, -84.09, -6],
    ["Puerto Ayora (Galápagos)", "Ecuador", -0.74, -90.31, -6],
    // UTC-7
    ["Hermosillo", "Mexic", 29.07, -110.96, -7],
    ["Phoenix", "SUA", 33.45, -112.07, -7],
    ["Denver", "SUA", 39.74, -104.99, -7],
    ["Salt Lake City", "SUA", 40.76, -111.89, -7],
    ["Calgary", "Canada", 51.05, -114.07, -7],
    ["Edmonton", "Canada", 53.55, -113.49, -7],
    // UTC-8
    ["Vancouver", "Canada", 49.28, -123.12, -8],
    ["Seattle", "SUA", 47.61, -122.33, -8],
    ["Portland", "SUA", 45.52, -122.68, -8],
    ["San Francisco", "SUA", 37.77, -122.42, -8],
    ["Las Vegas", "SUA", 36.17, -115.14, -8],
    ["Los Angeles", "SUA", 34.05, -118.24, -8],
    ["San Diego", "SUA", 32.72, -117.16, -8],
    // UTC-9
    ["Juneau", "SUA (Alaska)", 58.3, -134.42, -9],
    ["Anchorage", "SUA (Alaska)", 61.22, -149.9, -9],
    ["Fairbanks", "SUA (Alaska)", 64.84, -147.72, -9],
    ["Rikitea (Gambier)", "Polinezia Franceză", -23.12, -134.97, -9],
    // UTC-9:30
    ["Taiohae (Marchize)", "Polinezia Franceză", -8.91, -140.1, -9.5],
    // UTC-10
    ["Papeete (Tahiti)", "Polinezia Franceză", -17.54, -149.57, -10],
    ["Avarua (Rarotonga)", "Insulele Cook", -21.21, -159.78, -10],
    ["Honolulu", "SUA (Hawaii)", 21.31, -157.86, -10],
    // UTC-11
    ["Alofi", "Niue", -19.06, -169.92, -11],
    ["Pago Pago", "Samoa Americană", -14.28, -170.7, -11],
  ];

  const POLE = { name: "Polul Nord", country: "Atelierul Moșului", lat: 90, lon: 0 };
  const MIN = 60e3;

  // Construiește orarul pentru anul dat (Ajunul lui Crăciun = 24 decembrie anul `year`)
  function buildSchedule(year) {
    const midnightUTC = Date.UTC(year, 11, 25, 0, 0, 0);
    const stops = STOPS.map((s, i) => ({
      i, name: s[0], country: s[1], lat: s[2], lon: s[3], tz: s[4], anchor: !!s[5],
      center: midnightUTC - s[4] * 3600e3,
    }));
    // grupare pe fus orar (consecutive)
    const groups = [];
    for (const s of stops) {
      const g = groups[groups.length - 1];
      if (g && g.tz === s.tz) g.items.push(s); else groups.push({ tz: s.tz, c: s.center, items: [s] });
    }
    groups.forEach((g, gi) => {
      const prev = groups[gi - 1], next = groups[gi + 1];
      let lo = g.c - 25 * MIN, hi = g.c + 25 * MIN;
      if (prev) lo = Math.max(lo, (g.c + prev.c) / 2 + 1 * MIN);
      if (next) hi = Math.min(hi, (g.c + next.c) / 2 - 1 * MIN);
      const n = g.items.length;
      if (n === 1) { g.items[0].t = g.c; return; }
      const a = g.items.findIndex(s => s.anchor);
      if (a > 0 && a < n - 1) {
        g.items.forEach((s, k) => {
          s.t = k <= a ? lo + (g.c - lo) * (k / a) : g.c + (hi - g.c) * ((k - a) / (n - 1 - a));
        });
      } else {
        g.items.forEach((s, k) => { s.t = lo + (hi - lo) * (k / (n - 1)); });
      }
    });
    const depart = stops[0].t - 60 * MIN;
    const back = stops[stops.length - 1].t + 60 * MIN;
    const R = 6371;
    const rad = Math.PI / 180;
    function dist(a, b) {
      const dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
      const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
      return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
    }
    // Puncte de traseu: Pol -> opriri -> Pol
    const pts = [{ ...POLE, t: depart, pole: true }, ...stops, { ...POLE, t: back, pole: true, home: true }];
    let cum = 0;
    pts.forEach((p, k) => {
      if (k > 0) cum += dist(pts[k - 1], p);
      p.cumKm = cum;
    });
    return { year, stops, pts, depart, back, totalKm: cum, dist };
  }

  const api = { STOPS, POLE, buildSchedule };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.SantaRoute = api;
})(this);
