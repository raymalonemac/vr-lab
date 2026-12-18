/* ---------------------------------------------------------------------------
   THE STATIONS. Every radio in the lab comes from here, and only stations
   without advertising are allowed in: public or listener-supported ones.

     FIP (Radio France)  · its channels by style, music without adverts. The
                           ?id= matters: without it an advert can come first.
     Radio Swiss (SRG)   · Jazz, Classic, Pop: "without adverts"
     Radio Paradise      · listener-supported, no adverts
     Happy / Merry Christmas Radio · listener-supported, commercial-free
     Bassdrive           · drum and bass

   Not 181.FM (American adverts) and not SomaFM (it refuses to play inside
   other sites, and its terms say so). tools/radios.html tries them all.
   --------------------------------------------------------------------------- */
const fip = n => `https://icecast.radiofrance.fr/${n}-midfi.mp3?id=radiofrance`, swiss = n => `https://stream.srg-ssr.ch/m/${n}/mp3_128`, rp = n => `https://stream.radioparadise.com/${n}`, noel = n => `https://stream.halloweenradio.net/listen/${n}_christmas_radio/mp3`;
export const ST = {
  jazz: swiss('rsj'), classique: swiss('rsc_fr'), pop: swiss('rsp'),
  paradis: rp('mp3-128'), doux: rp('mellow-128'), rock: rp('rock-128'),
  fiprock: fip('fiprock'), fipjazz: fip('fipjazz'), groove: fip('fipgroove'), monde: fip('fipworld'), fippop: fip('fippop'), electro: fip('fipelectro'), reggae: fip('fipreggae'),
  noel: noel('merry'), noelpop: noel('happy'),
  bass: 'https://bassdrive.radioca.st/stream/1/', bass2: 'https://bassdrive.radioca.st/stream', bass3: 'https://bassdrive.radioca.st/;',
};
/* for the car and the drone: a name, then its addresses */
export const NOEL = [['Noël · classique', ST.noel], ['Noël · pop', ST.noelpop]];
export const DIAL = [['Rock', ST.rock, ST.fiprock], ['Drum and bass', ST.bass, ST.bass2, ST.bass3], ['Groove', ST.groove], ['Tranquille', ST.doux], ['Pop', ST.pop, ST.fippop], ['Jazz', ST.jazz, ST.fipjazz], ['Radio Paradise', ST.paradis], ['Reggae', ST.reggae], ['Électro', ST.electro], ['Musiques du monde', ST.monde], ['Classique', ST.classique]];
