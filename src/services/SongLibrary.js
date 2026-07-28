import { Song } from '../models/Song';

const seedSongs = [
  new Song({
    title: 'Pange Lingua Gloriosi',
    author: 'St. Thomas Aquinas',
    language: 'Latin',
    lyrics: `[Am]Pange, lin[C]gua, glo[G]ri[Am]um
[F]Corporis [C]myste[G]ri[Am]um,
[Dm]Sanguinis[Am]que preti[Em]si,
[F]Quem in mundi [G]pre[Am]tium,
[F]Fructus ven[G]tris gene[Em]rosi
[F]Rex effu[G]dit gen[Am]tium.`,
    tags: ['Eucharist', 'Latin', 'Traditional', 'Communion', 'Chant'],
    musicalKey: 'Am',
    tempo: 70,
    melody: ['A4', 'C5', 'G4', 'A4', 'F4', 'C5', 'G4', 'A4'],
  }),
  new Song({
    title: 'Tantum Ergo Sacramentum',
    author: 'St. Thomas Aquinas',
    language: 'Latin',
    lyrics: `[G]Tantum [D]ergo Sa[Em]cramen[Bm]tum
[C]Venere[G]mur cer[C]nu[Em]i,
[C]Et anti[G]quum docu[Em]mentum
[D]Novo ce[G]dat ri[D]tu[G]i.
[C]Praestet fi[G]des supple[Em]mentum
[D]Sensuum de[G]fec[Em]tu[Am]i.`,
    tags: ['Eucharist', 'Latin', 'Traditional', 'Benediction', 'Chant'],
    musicalKey: 'G',
    tempo: 75,
    melody: ['G4', 'D4', 'E4', 'B4', 'C5', 'G4', 'A4', 'E4'],
  }),
  new Song({
    title: 'Holy God, We Praise Thy Name',
    author: 'Traditional',
    language: 'English',
    lyrics: `[G]Holy God, we [D]praise Thy [G]name;
[C]Lord of [G]all, we [D]bow before [G]Thee.
[G]All on earth Thy [D]scepter [G]claim,
[C]All in [G]Heaven a[D]bove a[G]dore Thee.
[C]Infinite Thy [G]vast do[D]main,
[C]Ever[G]lasting [D]is Thy [G]reign.`,
    tags: ['Processional', 'English', 'Traditional', 'Hymn', 'Trinity'],
    musicalKey: 'G',
    tempo: 100,
    melody: ['G4', 'D4', 'G4', 'C5', 'G4', 'D4', 'G4'],
  }),
  new Song({
    title: 'Immaculate Mary',
    author: 'Traditional',
    language: 'English',
    lyrics: `[C]Immaculate [G]Mary, your [C]praises we [F]sing,
You [C]reign now in [G]splendor with [C]Heaven's high [G]King.
[F]Ave, [C]Ave, [G]Ave Ma[C]ri[F]a,
[F]Ave, [C]Ave, [G]Ma[C]ri[F]a. [G]`,
    tags: ['Marian', 'English', 'Traditional', 'Hymn', 'May'],
    musicalKey: 'C',
    tempo: 90,
    melody: ['C5', 'G4', 'C5', 'F4', 'C5', 'G4', 'C5'],
  }),
  new Song({
    title: 'Ave Maria',
    author: 'Traditional',
    language: 'Latin',
    lyrics: `[Dm]Ave Ma[D]ria, [G]gratia [Dm]plena,
[Dm]Dominus [A]tecum,
[G]benedicta tu in muli[Am]eribus,
[Dm]et benedictus [A]fructus ven[Dm]tris tu[Am]i, Je[Dm]sus.
[A]Sancta Maria, [Dm]Mater Dei,
[G]ora pro no[Dm]bis pec[A]catóri[Am]bus,
[Dm]nunc et in ho[A]ra mor[Dm]tis nostrae. A[Dm]men.`,
    tags: ['Marian', 'Latin', 'Traditional', 'Chant', 'Devotion'],
    musicalKey: 'Dm',
    tempo: 60,
    melody: ['D4', 'A4', 'G4', 'D4', 'A4', 'D4'],
  }),
  new Song({
    title: 'Come, Holy Ghost',
    author: 'Traditional',
    language: 'English',
    lyrics: `[D]Come, Holy [A]Ghost, our [D]souls in[G]spire,
[D]And lighten [A]with celes[D]tial fire.
[G]Thou the Anoin[D]ting Spirit [A]art,
[G]Who dost Thy [D]sevenfold [A]gifts im[D]part.`,
    tags: ['Pentecost', 'English', 'Traditional', 'Hymn'],
    musicalKey: 'D',
    tempo: 85,
    melody: ['D4', 'A4', 'D4', 'G4', 'D4', 'A4', 'D4'],
  }),
  new Song({
    title: 'O Come, All Ye Faithful',
    author: 'John Francis Wade',
    language: 'English',
    lyrics: `[G]O come, all [D]ye faith[G]ful, joy[Bm]ful and [Em]tri[C]umphant,
[G]O come [C]ye, O [Am]come [D]ye to Bethle[G]hem.
[G]Come and be[C]hold [G]Him, [Em]born the [A]King of [D]Angels;
[G]O come, let us [D]a[G]dore [C]Him, [G]O come, let us [D]a[G]dore [C]Him,
[G]O come, let us [D]a[G]dore Him, [C]Christ the [D]Lord. [G]`,
    tags: ['Christmas', 'English', 'Traditional', 'Hymn', 'Advent'],
    musicalKey: 'G',
    tempo: 95,
    melody: ['G4', 'D4', 'G4', 'B4', 'E4', 'C5', 'G4'],
  }),
  new Song({
    title: 'Praise to the Lord, the Almighty',
    author: 'Joachim Neander',
    language: 'English',
    lyrics: `[G]Praise to the [D]Lord, the Al[G]mighty, the [C]King of cre[G]ation;
[G]O my soul, [D]praise Him, for [G]He is thy [C]health and sal[G]vation!
[Am]All ye who [D]hear, [G]now to His [Em]temple draw [Am]near,
[C]Join me in [G]glad ad[D]ora[G]tion!`,
    tags: ['Processional', 'English', 'Traditional', 'Hymn', 'Praise'],
    musicalKey: 'G',
    tempo: 110,
    melody: ['G4', 'D4', 'G4', 'C5', 'G4', 'D4', 'G4'],
  }),
  new Song({
    title: 'Attende Domine',
    author: 'Traditional',
    language: 'Latin',
    lyrics: `[Dm]Attende [A]Domine, [Dm]miserator [Gm]supplices,
[Dm]clamantes [A]tibi [Dm]filii. [A]
[Dm]Ad te levamus [A]animas mo[Dm]rilentas,
[Gm]peccatorum [Dm]fas agnos[A]centium. [Dm]`,
    tags: ['Lent', 'Latin', 'Traditional', 'Chant', 'Penitential'],
    musicalKey: 'Dm',
    tempo: 65,
    melody: ['D4', 'A4', 'D4', 'G4', 'D4', 'A4', 'D4'],
  }),
  new Song({
    title: 'Regina Caeli',
    author: 'Traditional',
    language: 'Latin',
    lyrics: `[G]Regina cae[D]li, laeta[Em]re, al[le[G]luia,
[C]Quia quem me[G]ruisti por[D]tare, al[Em]lelu[G]ia,
[C]Resurrexit, sicut [G]dixit, al[Em]lelu[C]ia,
[D]Ora pro nobis De[G]um, al[Em]lelu[D]ia, al[G]leluia.`,
    tags: ['Easter', 'Marian', 'Latin', 'Traditional', 'Chant'],
    musicalKey: 'G',
    tempo: 80,
    melody: ['G4', 'D4', 'E4', 'C5', 'G4', 'D4', 'E4'],
  }),
];

export { seedSongs };
