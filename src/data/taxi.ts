export interface TaxiCity {
  name: string;
  lat: number;
  lon: number;
  taxiName: string;
  number: string;
}

export const TAXI_CITIES: TaxiCity[] = [
  { name: 'Bari', lat: 41.1171, lon: 16.8719, taxiName: 'Apulia Taxi Bari', number: '0805543333' },
  { name: 'Bergamo', lat: 45.6983, lon: 9.6773, taxiName: 'Radio Taxi Bergamo', number: '0354519090' },
  { name: 'Bologna', lat: 44.4949, lon: 11.3426, taxiName: 'Cotabo', number: '051372727' },
  { name: 'Bolzano', lat: 46.4908, lon: 11.3398, taxiName: 'Radio Taxi Bolzano', number: '0471981111' },
  { name: 'Brescia', lat: 45.5416, lon: 10.2118, taxiName: 'Radio Taxi Brixia', number: '03035111' },
  { name: 'Cagliari', lat: 39.2238, lon: 9.1216, taxiName: 'Rossoblù Taxi Cagliari', number: '0706655' },
  { name: 'Catania', lat: 37.5079, lon: 15.083, taxiName: 'Social Taxi Catania', number: '0958833' },
  { name: 'Firenze', lat: 43.7696, lon: 11.2558, taxiName: 'SoCoTa Firenze', number: '0554242' },
  { name: 'Genova', lat: 44.4056, lon: 8.9463, taxiName: 'Radio Taxi Genova', number: '0105966' },
  { name: 'Livorno', lat: 43.5485, lon: 10.3106, taxiName: 'Consorzio Taxi Livorno', number: '0586883377' },
  { name: 'Messina', lat: 38.1938, lon: 15.554, taxiName: 'Radio Taxi Jolli', number: '0906505' },
  { name: 'Milano', lat: 45.4642, lon: 9.19, taxiName: 'Taxiblu', number: '024040' },
  { name: 'Modena', lat: 44.6471, lon: 10.9252, taxiName: 'Cotamo Modena', number: '059374242' },
  { name: 'Monza', lat: 45.5845, lon: 9.2735, taxiName: 'Radio Taxi Monza', number: '03936379' },
  { name: 'Napoli', lat: 40.8518, lon: 14.2681, taxiName: 'Taxi Napoli', number: '0818888' },
  { name: 'Padova', lat: 45.4064, lon: 11.8768, taxiName: 'Radio Taxi Padova', number: '049651333' },
  { name: 'Palermo', lat: 38.1157, lon: 13.3615, taxiName: 'Radio Taxi Trinacria', number: '0916878' },
  { name: 'Parma', lat: 44.8015, lon: 10.3279, taxiName: 'Radio Taxi Parma', number: '0521252562' },
  { name: 'Perugia', lat: 43.1107, lon: 12.3908, taxiName: 'Radio Taxi Perugia', number: '0755004888' },
  { name: 'Reggio Emilia', lat: 44.6982, lon: 10.6312, taxiName: 'Consorzio Taxisti Reggiani', number: '0522452545' },
  { name: 'Rimini', lat: 44.0575, lon: 12.5653, taxiName: 'Radio Taxi Rimini', number: '054150020' },
  { name: 'Roma', lat: 41.9028, lon: 12.4964, taxiName: 'Radio Taxi Roma', number: '063570' },
  { name: 'Salerno', lat: 40.678, lon: 14.7564, taxiName: 'Radio Taxi Salerno', number: '089757575' },
  { name: 'Taranto', lat: 40.4644, lon: 17.247, taxiName: 'Taxi Taranto', number: '0997354858' },
  { name: 'Torino', lat: 45.0703, lon: 7.6869, taxiName: 'Taxi Torino', number: '0115730' },
  { name: 'Trento', lat: 46.0704, lon: 11.1211, taxiName: 'Radio Taxi Trento', number: '0461930002' },
  { name: 'Venezia', lat: 45.4408, lon: 12.3155, taxiName: 'Venezia Taxi', number: '0415964' },
  { name: 'Verona', lat: 45.4384, lon: 10.9916, taxiName: 'Unione Radiotaxi Verona', number: '045532666' },
];
