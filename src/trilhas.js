// Músicas do jogo: gravações escolhidas pelo usuário, em musicas/<arquivo>.mp3 (todas em -16 LUFS, feitas por musicas/receita/prepara.sh).
// Cada música toca inteira e recomeça. Opcionais: de/ate = trecho que repete, em segundos; db = ajuste fino de volume.
export const TRILHAS={
 llama:{nome:'Surfing Llama',autor:'Bird Creek'},
 beachbrazil:{nome:'Beach Brazil',autor:'TrackTribe'},
 wayappears:{nome:'The Way Appears',autor:'LATP Audio'},
 wavewalker:{nome:'Wavewalker',autor:'LATP Audio'},
 venicebeach:{nome:'Venice Beach',autor:'Topher Mohr and Alex Elena'},
 catchaway:{nome:'Catch a Way',autor:'Everet Almond'},
 tidalwave:{nome:'Tidal Wave',autor:'Silent Partner'},
 overdrive:{nome:'Overdrive Ride',autor:"Dan 'Lebo' Lebowitz"},
 ledfoot:{nome:'Led Foot',autor:'Ethan Meixsell'},
 marinating:{nome:'Marinating in the Moment',autor:'LATP Audio'},
};
/** músicas de cada praia; com mais de uma, elas se revezam a cada visita */
export const DA_PRAIA={havai:['llama'],rio:['beachbrazil'],coqueiros:['wayappears'],noronha:['wavewalker'],california:['venicebeach','catchaway'],barra:['tidalwave'],nazare:['overdrive','ledfoot'],poente:['marinating']};
