# Skaņa un Furjē transformācija

Jauno fiziķu skolas akustikas nodarbības demonstrējums. Patstāvīga statiska tīmekļa lapa latviešu valodā, bez ārējām bibliotēkām, servera loģikas vai datu augšupielādes.

## Palaišana

1. Atarhivē ZIP failu.
2. Atver termināli mapē, kurā atrodas `index.html`.
3. Izpildi `python3 -m http.server 8000` (Windows: `py -m http.server 8000`).
4. Pārlūkā atver `http://localhost:8000`.

Neatver `index.html` tieši no failu sistēmas: pārlūka drošības ierobežojumi var neļaut palaist JavaScript moduļus un Web Worker. Mikrofona ierakstam nepieciešams HTTPS vai localhost, mikrofona atļauja un MediaRecorder atbalsts.

## Publicēšana GitHub Pages

- Izveido GitHub repozitoriju un ievieto tajā visus atarhivētos failus (tā, lai `index.html` būtu repozitorija saknē).
- Settings → Pages → Build and deployment → Deploy from a branch → `main` → `/ (root)` → Save.
- Atver GitHub norādīto HTTPS adresi. Nekāda būvēšana vai npm pakotņu instalēšana nav vajadzīga. Visas vietējās saites ir relatīvas, tāpēc darbojas arī projekta apakšadresē.
- Pagaidu demonstrējuma galvenē un kājenē ir saites uz https://jfs.lu.lv/.

## Demonstrējuma uzbūve

- **Skaņas avots:** izvēlnē pieejami trīs paraugi: **Balss** no lokālā `default.wav`, **Notis** ar zemu noti, augstu noti un abu skaņu vienlaicīgu atskaņojumu ar asiem sākumiem un klusām pauzēm starp tiem, kā arī **Zāģveida funkcija** — asa zāģveida forma, kuras pamatfrekvence vienā sekundē slīd no 160 līdz 3 200 Hz un tad atiestatās; piecos sekundēs ir pieci atkārtojumi. Ja `default.wav` nav pieejams, Balss izmanto iebūvētu rezerves paraugu. Iespējams veikt līdz 5 s garu mikrofona ierakstu. Audio tiek pārveidots par 16 kHz mono signālu, atņemot tā vidējo vērtību un automātiski normalizējot maksimumu; ierakstam tiek nogriezts tikai klusais sākums un beigas.
- **Atskaņošana:** atsevišķas atskaņošanas, pauzes, atkārtošanas no sākuma un pozīcijas izvēles vadīklas. Oriģinālu un rekonstrukciju var salīdzināt ar vienu atskaņotāju, kas novietots tieši pirms vizualizācijas. Mainot komponenšu skaitu, atskaņošana tiek apturēta un pozīcija saglabāta; nospied atskaņošanas pogu, lai klausītos jauno signālu. Abiem avotiem tiek lietots viens un tas pats drošais pastiprinājums.
- **Viļņu forma:** oriģināls pelēkā krāsā; rekonstrukcijas summa zaļā krāsā. Atsevišķā grafikā redzamas pēdējās septiņas izvēlētās sinusoīdas: jaunākā oranžā krāsā ar necaurspīdību 1, iepriekšējās ar 1/2, 1/4 utt. Neatkarīgs laika mērogs ļauj apskatīt svārstības līdz 5 ms fragmentam; plašos mērogos signāls tiek attēlots ar min/max aploksni, lai izvairītos no maldinošas vizuālas aliasing parādības.
- **Spektrogramma:** viena izvēlētā signāla spektrogramma, bez pārklājumiem. Komponenšu skaita un loga garuma vadīklas darbojas neatkarīgi. Loga garumi: 8, 16, 32, 64, 128, 256 ms; Gausa logs, 75% pārklāšanās. Krāsu skala rāda lineāru relatīvo amplitūdu no 0 līdz 1, bez decibelu pārveidojuma.
- **Frekvenču spektrs:** abās cilnēs redzams oriģināla amplitūdu spektrs. Izvēlētās komponentes zaļas, jaunākā oranža; pieejams 1/2/4/8 kHz diapazons (kopīgs spektrogrammai). Pelēkās līnijas rāda maksimālo amplitūdu katrā ekrāna pikseļu grupā.

## Matemātika un veiktspēja

No visa signāla aprēķina FFT vienu reizi, papildinot signālu ar nullēm līdz nākamajai divnieka pakāpei. Pozitīvo frekvenču komplekso koeficientu amplitūdas ir `2|X[k]|/L` (DC un Nyquist komponentēm `|X[k]|/L`), kur L ir FFT garums. Izvēlas N lielākās amplitūdas, saglabā fāzi, atjauno konjugēti simetrisko spektru un veic inverso FFT. Tādējādi rekonstrukcija ir atbilstoša sinusoīdu summai; nav jāaprēķina 512 sinusoīdas katram audio paraugam. Nulles papildināšana ir skaitļošanas izvēle un nepalielina signāla patieso frekvenču izšķirtspēju. 512 nozīmē maksimālo izvēlēto komponenšu skaitu, nevis visa FFT frekvenču punktu skaitu.

STFT: Gausa logs un FFT katrā laika pozīcijā. Loga centrēšanai ārpus ieraksta izmanto nulles. Attēlo lineāru vienpusējā spektra amplitūdu ar loga summas korekciju, neizmantojot `log10` vai dB skalu. Spektrogrammas frekvenču solis ir `fs / L`, laika solis `L / (4 fs)`. Frekvenču solis nav identisks divu tuvu frekvenču praktiskajai izšķirtspējai. Pilnīgi patvaļīgu runas ierakstu nevar rekonstruēt bez zudumiem ar izvēlēto globālo komponenšu skaitu; šī atšķirība ir daļa no demonstrējuma.

Zāģveida paraugam `N` apzīmē tās pašas slīdošās fāzes Furjē rindas harmoniku skaitu. Tādējādi `N` rekonstrukcija paliek tajā pašā skaņas modelī un, palielinot `N`, asā zāģveida forma atjaunojas pakāpeniski.

FFT, inversā FFT un STFT darbojas Web Worker, nevis UI pavedienā. FFT tabulas tiek izmantotas atkārtoti, ierobežotas rekonstrukciju un spektrogrammu kešatmiņas novērš atkārtotus aprēķinus, slīdņu notikumi tiek apvienoti un novecojuši rezultāti ignorēti. Audio atskaņošanai nav jāveic frekvenču interpolācija. Nekādi ieraksti netiek sūtīti uz serveri.

## Faili un konfigurācija

| Fails | Saturs |
|---|---|
| `index.html` | Lapas struktūra un latviešu valodas saskarne |
| `style.css` | Krāsas, tipogrāfija, darbvirsmas un mobilais izkārtojums |
| `default.wav` | Noklusējuma lokālais audio paraugs |
| `JFS.png` | JFS logotips galvenē un vietnes ikonā |
| `config.js` | 16 kHz, 5 s, komponentes, logu garumi, Gausa loga un normalizācijas parametri |
| `dsp.js` | FFT, analīze, rekonstrukcija, STFT un sintezētais paraugs |
| `worker.js` | Aprēķinu pavediens un kešatmiņa |
| `app.js` | Saskarnes stāvoklis, grafiki, audio atskaņošana, ieraksts |
| `test.mjs` | Skaitliskie testi |
| `worker-test.mjs` | Aprēķinu moduļa ziņojumu testi |

Maini `CONFIG.maxComponents`, lai palielinātu vai samazinātu maksimālo N. Mainot loga garumus, izvēlies divnieka pakāpes, kas dalās ar 2. `CONFIG.stftOverlap` nosaka pārklāšanos, bet `CONFIG.gaussianSigma` — Gausa loga platumu. Ja vēlāk jāmaina paraugu ņemšanas frekvence, pārskati arī frekvenču diapazona izvēles un parauga signāla garumu. Krāsas ir `style.css` sākumā un grafiku krāsu konstantes `app.js`.

## Pārbaudes

Ar Node.js izpildi `npm test` vai atsevišķi `node test.mjs` un `node worker-test.mjs`. Nav jāinstalē atkarības.

Izstrādes vidē izpildīti skaitliskie testi un Worker ziņojumu testi, pārbaudīta JavaScript sintakse un HTML elementu identifikatoru atbilstība. Pirms nodarbības jāpārbauda reāla atskaņošana, mikrofona atļaujas un mobilais izkārtojums vismaz Chrome un Safari. Galvenē un vietnes ikonā izmantots `JFS.png` fails.

### Pirms publicēšanas

- Ar parauga skaņu salīdzini N = 1, 16, 128, 512 un oriģinālu.
- Spektrogrammā salīdzini 8 un 256 ms logus ar vienu un to pašu signālu.
- Ieraksti 2–5 s balsi, pārbaudi gan atskaņošanu, gan abas cilnes.
- Pārbaudi telefonu portreta režīmā un datoru; pārbaudi GitHub Pages adresi un JFS saites.
- Ja ir pieejams oficiālais JFS stila materiāls, saskaņo krāsas, logotipu un fontus pirms publiskas palaišanas.
