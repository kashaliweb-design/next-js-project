// Countries and Cities data for registration form

export interface Country {
  code: string;
  name: string;
  cities: string[];
}

export const COUNTRIES: Country[] = [
  {
    code: 'US',
    name: 'United States',
    cities: [
      'New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia',
      'San Antonio', 'San Diego', 'Dallas', 'San Jose', 'Austin', 'Jacksonville',
      'Fort Worth', 'Columbus', 'Charlotte', 'San Francisco', 'Indianapolis',
      'Seattle', 'Denver', 'Washington DC', 'Boston', 'El Paso', 'Nashville',
      'Detroit', 'Oklahoma City', 'Portland', 'Las Vegas', 'Memphis', 'Louisville',
      'Baltimore', 'Milwaukee', 'Albuquerque', 'Tucson', 'Fresno', 'Mesa',
      'Sacramento', 'Atlanta', 'Kansas City', 'Colorado Springs', 'Miami',
      'Raleigh', 'Omaha', 'Long Beach', 'Virginia Beach', 'Oakland', 'Minneapolis',
      'Tulsa', 'Arlington', 'Tampa', 'New Orleans', 'Wichita', 'Cleveland',
      'Tampa Bay', 'Bakersfield', 'Aurora', 'Anaheim', 'Honolulu', 'Santa Ana',
      'Corpus Christi', 'Riverside', 'Lexington', 'Henderson', 'Stockton',
      'Henderson', 'Saint Paul', 'St. Louis', 'Cincinnati', 'Pittsburgh',
      'Greensboro', 'Anchorage', 'Plano', 'Lincoln', 'Orlando', 'Irvine',
      'Newark', 'Durham', 'Chula Vista', 'Toledo', 'Fort Wayne', 'St. Petersburg',
      'Laredo', 'Jersey City', 'Chandler', 'Madison', 'Lubbock', 'Scottsdale',
      'Reno', 'Buffalo', 'Gilbert', 'Glendale', 'North Las Vegas', 'Winston-Salem',
      'Chesapeake', 'Norfolk', 'Fremont', 'Garland', 'Irving', 'Hialeah',
      'Richmond', 'Boise', 'Spokane', 'Baton Rouge'
    ]
  },
  {
    code: 'CA',
    name: 'Canada',
    cities: [
      'Toronto', 'Montreal', 'Vancouver', 'Calgary', 'Edmonton', 'Ottawa',
      'Winnipeg', 'Quebec City', 'Hamilton', 'Kitchener', 'London', 'Victoria',
      'Halifax', 'Oshawa', 'Windsor', 'Saskatoon', 'Barrie', 'Regina',
      'Sudbury', 'Abbotsford', 'Sarnia', 'Sherbrooke', 'Saint John', 'Drummondville',
      'Moncton', 'Red Deer', 'Chilliwack', 'Kamloops', 'Nanaimo', 'Fredericton',
      'Prince George', 'Peterborough', 'Sault Ste. Marie', 'Lethbridge',
      'Kelowna', 'Prince Albert', 'Medicine Hat', 'Drummondville', 'Wood Buffalo',
      'Grande Prairie', 'Johnstown', 'St. Johns', 'Thunder Bay', 'Waterloo',
      'Brantford', 'Welland', 'Belleville', 'North Bay', 'Saint-Jean-sur-Richelieu',
      'Chatham-Kent', 'Chilliwack', 'Cape Breton', 'Pickering', 'Kawartha Lakes',
      'Niagara Falls', 'Kamloops', 'Fredericton', 'Moncton', 'Prince George'
    ]
  },
  {
    code: 'GB',
    name: 'United Kingdom',
    cities: [
      'London', 'Manchester', 'Birmingham', 'Leeds', 'Glasgow', 'Southampton',
      'Liverpool', 'Newcastle', 'Nottingham', 'Sheffield', 'Bristol', 'Belfast',
      'Leicester', 'Edinburgh', 'Caerdydd', 'Worthing', 'Stoke-on-Trent',
      'Coventry', 'Sunderland', 'Birkenhead', 'Islington', 'Reading', 'Kingston upon Hull',
      'Preston', 'Newport', 'Swansea', 'Bradford', 'Southend-on-Sea', 'Derby',
      'Plymouth', 'Luton', 'Wolverhampton', 'City of Westminster', 'Southampton',
      'Blackpool', 'Milton Keynes', 'Bexley', 'Northampton', 'Archway', 'Norwich',
      'Dudley', 'Aberdeen', 'Portsmouth', 'Sutton', 'Swindon', 'Crawley',
      'Stockport', 'Bury', 'Watford', 'South Shields', 'Slough', 'West Bromwich',
      'York', 'Telford', 'Newcastle upon Tyne', 'Basingstoke', 'Doncaster',
      'Bath', 'Worcester', 'Hemel Hempstead', 'High Wycombe', 'Lincoln',
      'Dagenham', 'Luton', 'Chatham', 'Dunfermline', 'Chester', 'Exeter',
      'Blackburn', 'Birkenhead', 'Sale', 'Colchester', 'Woking', 'Cheltenham',
      'Gloucester', 'Saint Albans', 'Lincoln', 'Basildon', 'Gillingham',
      'Worcester', 'Hastings', 'Crawley', 'Stockport'
    ]
  },
  {
    code: 'AE',
    name: 'United Arab Emirates',
    cities: [
      'Dubai', 'Abu Dhabi', 'Sharjah', 'Al Ain', 'Ajman', 'Ras Al Khaimah',
      'Fujairah', 'Umm Al Quwain', 'Khor Fakkan', 'Dibba Al Fujairah',
      'Madinat Zayed', 'Ruwais', 'Liwa Oasis', 'Al Gharbia', 'Al Ain City',
      'Al Ain', 'Al Ain', 'Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman', 'Ras Al Khaimah',
      'Fujairah', 'Umm Al Quwain', 'Al Ain', 'Abu Dhabi', 'Dubai', 'Sharjah',
      'Al Ain', 'Ajman', 'Ras Al Khaimah', 'Fujairah', 'Umm Al Quwain'
    ]
  },
  {
    code: 'SA',
    name: 'Saudi Arabia',
    cities: [
      'Riyadh', 'Jeddah', 'Mecca', 'Medina', 'Dammam', 'Khobar', 'Jubail',
      'Taif', 'Tabuk', 'Buraydah', 'Khamis Mushait', 'Hail', 'Arar',
      'Najran', 'Al Qatif', 'Abha', 'Yanbu', 'Al Khafji', 'Al Bahah',
      'Ar Rass', 'Baljurashi', 'Bisha', 'Duba', 'Hafr Al Batin',
      'Jizan', 'Jizan', 'Khamis Mushait', 'Mahayil', 'Najran', 'Qurayyat',
      'Rafha', 'Sakakah', 'Sharurah', 'Tabuk', 'Taif', 'Turaif',
      'Umluj', 'Wadi Al Dawasir', 'Yanbu', 'Zulfi'
    ]
  },
  {
    code: 'IN',
    name: 'India',
    cities: [
      'Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad',
      'Pune', 'Ahmedabad', 'Surat', 'Jaipur', 'Kanpur', 'Lucknow',
      'Nagpur', 'Visakhapatnam', 'Indore', 'Thane', 'Bhopal', 'Patna',
      'Vadodara', 'Ghaziabad', 'Ludhiana', 'Agra', 'Nashik', 'Faridabad',
      'Meerut', 'Rajkot', 'Kalyan', 'Vasai', 'Varanasi', 'Srinagar',
      'Aurangabad', 'Dhanbad', 'Amritsar', 'Navi Mumbai', 'Allahabad',
      'Ranchi', 'Howrah', 'Coimbatore', 'Jabalpur', 'Gwalior', 'Vijayawada',
      'Jodhpur', 'Madurai', 'Raipur', 'Kota', 'Guwahati', 'Chandigarh',
      'Thiruvananthapuram', 'Pimpri', 'Chinchwad'
    ]
  },
  {
    code: 'AU',
    name: 'Australia',
    cities: [
      'Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide', 'Canberra',
      'Gold Coast', 'Newcastle', 'Central Coast', 'Wollongong', 'Hobart',
      'Geelong', 'Townsville', 'Cairns', 'Darwin', 'Toowoomba', 'Ballarat',
      'Bendigo', 'Albury', 'Launceston', 'Mackay', 'Rockhampton', 'Bunbury',
      'Bundaberg', 'Coffs Harbour', 'Wagga Wagga', 'Hervey Bay', 'Mildura',
      'Shepparton', 'Mount Gambier', 'Port Macquarie', 'Gladstone',
      'Tamworth', 'Traralgon', 'Orange', 'Dubbo', 'Geraldton', 'Nowra',
      'Bathurst', 'Kalgoorlie', 'Warrnambool', 'Albany', 'Mount Isa',
      'Broken Hill', 'Burnie', 'Whyalla', 'Karratha', 'Griffith', 'Wangaratta'
    ]
  },
  {
    code: 'DE',
    name: 'Germany',
    cities: [
      'Berlin', 'Hamburg', 'Munich', 'Cologne', 'Frankfurt', 'Stuttgart',
      'Düsseldorf', 'Dortmund', 'Essen', 'Leipzig', 'Bremen', 'Dresden',
      'Hannover', 'Nuremberg', 'Duisburg', 'Bochum', 'Wuppertal', 'Bielefeld',
      'Bonn', 'Münster', 'Karlsruhe', 'Mannheim', 'Augsburg', 'Wiesbaden',
      'Gelsenkirchen', 'Mönchengladbach', 'Braunschweig', 'Chemnitz', 'Kiel',
      'Aachen', 'Halle', 'Magdeburg', 'Freiburg', 'Krefeld', 'Lübeck',
      'Oberhausen', 'Rostock', 'Kassel', 'Hagen', 'Hamm', 'Mainz', 'Saarbrücken',
      'Herne', 'Mülheim', 'Solingen', 'Osnabrück', 'Ludwigshafen', 'Leverkusen',
      'Oldenburg', 'Neuss', 'Heidelberg', 'Darmstadt', 'Paderborn', 'Regensburg'
    ]
  },
  {
    code: 'FR',
    name: 'France',
    cities: [
      'Paris', 'Marseille', 'Lyon', 'Toulouse', 'Nice', 'Nantes', 'Strasbourg',
      'Montpellier', 'Bordeaux', 'Lille', 'Rennes', 'Reims', 'Le Havre',
      'Saint-Étienne', 'Toulon', 'Angers', 'Grenoble', 'Dijon', 'Nîmes',
      'Aix-en-Provence', 'Saint-Denis', 'Le Mans', 'Clermont-Ferrand', 'Brest',
      'Limoges', 'Tours', 'Amiens', 'Perpignan', 'Metz', 'Besançon', 'Orléans',
      'Caen', 'Mulhouse', 'Rouen', 'Boulogne-Billancourt', 'Nancy', 'Argenteuil',
      'Saint-Denis', 'Roubaix', 'Tourcoing', 'Nanterre', 'Vitry-sur-Seine',
      'Créteil', 'Dunkerque', 'Poitiers', 'Asnières-sur-Seine', 'Courbevoie',
      'Versailles', 'Colombes', 'Fort-de-France', 'Marseille', 'Lyon'
    ]
  },
  {
    code: 'IT',
    name: 'Italy',
    cities: [
      'Rome', 'Milan', 'Naples', 'Turin', 'Palermo', 'Genoa', 'Bologna',
      'Florence', 'Bari', 'Catania', 'Venice', 'Verona', 'Messina', 'Padua',
      'Trieste', 'Brescia', 'Parma', 'Taranto', 'Prato', 'Modena', 'Reggio Calabria',
      'Reggio Emilia', 'Perugia', 'Livorno', 'Ravenna', 'Cagliari', 'Foggia',
      'Rimini', 'Salerno', 'Ferrara', 'Sassari', 'Monza', 'Syracuse', 'Bergamo',
      'Pescara', 'Latina', 'Vicenza', 'Terni', 'Forlì', 'Trento', 'Novara',
      'Piacenza', 'Ancona', 'Lecce', 'Bolzano', 'Catanzaro', 'La Spezia',
      'Udine', 'Torre del Greco', 'Andria', 'Brindisi', 'Giugliano in Campania'
    ]
  },
  {
    code: 'ES',
    name: 'Spain',
    cities: [
      'Madrid', 'Barcelona', 'Valencia', 'Seville', 'Saragossa', 'Málaga',
      'Murcia', 'Palma', 'Las Palmas', 'Bilbao', 'Alicante', 'Córdoba',
      'Valladolid', 'Vigo', 'Gijón', 'Hospitalet', 'A Coruña', 'Vitoria',
      'Granada', 'Elche', 'Oviedo', 'Badalona', 'Cartagena', 'Terrassa',
      'Jerez', 'Sabadell', 'Móstoles', 'Alcalá de Henares', 'Fuenlabrada',
      'Almería', 'Leganés', 'San Sebastián', 'Getafe', 'Burgos', 'Albacete',
      'Castellón', 'Santander', 'Logroño', 'Badajoz', 'Salamanca', 'Huelva',
      'Lérida', 'Tarragona', 'León', 'Cádiz', 'Jaén', 'Ourense', 'Lugo',
      'Girona', 'Cáceres', 'Melilla', 'Marbella', 'Santa Cruz de Tenerife'
    ]
  },
  {
    code: 'JP',
    name: 'Japan',
    cities: [
      'Tokyo', 'Yokohama', 'Osaka', 'Nagoya', 'Sapporo', 'Fukuoka', 'Kawasaki',
      'Kobe', 'Kawagoe', 'Shinjuku', 'Yokohama', 'Osaka', 'Nagoya', 'Sapporo',
      'Fukuoka', 'Kawasaki', 'Saitama', 'Hiroshima', 'Sendai', 'Kitakyushu',
      'Chiba', 'Sakai', 'Niigata', 'Hamamatsu', 'Kumamoto', 'Sagamihara',
      'Okayama', 'Shizuoka', 'Kagoshima', 'Hachioji', 'Niigata', 'Amagasaki',
      'Oita', 'Kanazawa', 'Nagasaki', 'Tsu', 'Yokosuka', 'Matsuyama',
      'Kawaguchi', 'Ichikawa', 'Fukuyama', 'Amagasaki', 'Nishinomiya',
      'Kure', 'Imabari', 'Takasago', 'Fujieda', 'Koga', 'Hiratsuka', 'Kasai'
    ]
  },
  {
    code: 'CN',
    name: 'China',
    cities: [
      'Shanghai', 'Beijing', 'Guangzhou', 'Shenzhen', 'Tianjin', 'Chongqing',
      'Suzhou', 'Chengdu', 'Wuhan', 'Hangzhou', 'Nanjing', 'Xi\'an',
      'Shenyang', 'Harbin', 'Jinan', 'Qingdao', 'Dalian', 'Zhengzhou',
      'Shijiazhuang', 'Taiyuan', 'Changchun', 'Urumqi', 'Lanzhou', 'Yinchuan',
      'Xining', 'Hefei', 'Nanchang', 'Fuzhou', 'Nanning', 'Haikou',
      'Guiyang', 'Kunming', 'Lhasa', 'Hohhot', 'Changsha', 'Wuxi',
      'Ningbo', 'Wenzhou', 'Xuzhou', 'Changzhou', 'Yangzhou', 'Nantong',
      'Jiaxing', 'Jinhua', 'Taizhou', 'Yancheng', 'Yangzhou', 'Weifang',
      'Zibo', 'Yantai', 'Weihai', 'Rizhao', 'Qingdao', 'Jinan'
    ]
  },
  {
    code: 'BR',
    name: 'Brazil',
    cities: [
      'São Paulo', 'Rio de Janeiro', 'Salvador', 'Brasília', 'Fortaleza',
      'Belo Horizonte', 'Manaus', 'Curitiba', 'Recife', 'Porto Alegre',
      'Belém', 'Goiânia', 'Guarulhos', 'Campinas', 'São Luís', 'São Gonçalo',
      'Maceió', 'Duque de Caxias', 'Natal', 'Teresina', 'São Bernardo do Campo',
      'Campo Grande', 'Osasco', 'Santo André', 'João Pessoa', 'Jaboatão dos Guararapes',
      'Contagem', 'São José dos Campos', 'Uberlândia', 'Feira de Santana',
      'Ribeirão Preto', 'Sorocaba', 'Niterói', 'Cuiabá', 'Aracaju',
      'Santos', 'São João de Meriti', 'Mauá', 'São José do Rio Preto',
      'São Vicente', 'Mogi das Cruzes', 'Betim', 'Diadema', 'Carapicuíba',
      'Piracicaba', 'Bauru', 'Franca', 'São Carlos', 'Itabuna', 'Vitoria'
    ]
  },
  {
    code: 'RU',
    name: 'Russia',
    cities: [
      'Moscow', 'Saint Petersburg', 'Novosibirsk', 'Yekaterinburg', 'Kazan',
      'Nizhny Novgorod', 'Chelyabinsk', 'Omsk', 'Samara', 'Rostov-on-Don',
      'Ufa', 'Krasnoyarsk', 'Voronezh', 'Perm', 'Volgograd', 'Krasnodar',
      'Saratov', 'Tyumen', 'Tolyatti', 'Izhevsk', 'Barnaul', 'Ulyanovsk',
      'Irkutsk', 'Khabarovsk', 'Yaroslavl', 'Vladivostok', 'Makhachkala',
      'Tomsk', 'Orenburg', 'Kemerovo', 'Novokuznetsk', 'Ryazan', 'Astrakhan',
      'Naberezhnye Chelny', 'Penza', 'Lipetsk', 'Kirov', 'Cheboksary',
      'Balashikha', 'Kaliningrad', 'Kursk', 'Stavropol', 'Ulan-Ude',
      'Tver', 'Magnitogorsk', 'Sochi', 'Ivanovo', 'Bryansk', 'Belgorod'
    ]
  },
  {
    code: 'MX',
    name: 'Mexico',
    cities: [
      'Mexico City', 'Guadalajara', 'Monterrey', 'Puebla', 'Tijuana',
      'León', 'Juárez', 'Torreón', 'Querétaro', 'Mérida', 'Mexicali',
      'Aguascalientes', 'Cuernavaca', 'Acapulco', 'Tampico', 'Chihuahua',
      'Morelia', 'Saltillo', 'Veracruz', 'Culiacán', 'Cancún', 'Hermosillo',
      'Tuxtla Gutiérrez', 'Reynosa', 'Toluca', 'Durango', 'Villahermosa',
      'Heroica Matamoros', 'Mazatlán', 'Xalapa', 'San Luis Potosí',
      'Tepic', 'Cuautitlán Izcalli', 'Victoria de Durango', 'Ciudad Apodaca',
      'Tonalá', 'Irapuato', 'Tlalnepantla', 'Calexico', 'Pachuca',
      'Guasave', 'Chilpancingo', 'Coatzacoalcos', 'Naucalpan', 'Tapachula'
    ]
  },
  {
    code: 'SG',
    name: 'Singapore',
    cities: [
      'Singapore', 'Jurong East', 'Jurong West', 'Woodlands', 'Hougang',
      'Tampines', 'Pasir Ris', 'Bukit Batok', 'Bukit Merah', 'Toa Payoh',
      'Serangoon', 'Geylang', 'Sembawang', 'Punggol', 'Ang Mo Kio',
      'Bedok', 'Bishan', 'Queenstown', 'Clementi', 'Jurong', 'Choa Chu Kang',
      'Sengkang', 'Yishun', 'Kallang', 'Novena', 'Rochor', 'Downtown Core',
      'Outram', 'River Valley', 'Tanglin', 'Orchard', 'Bukit Timah',
      'Holland', 'Newton', 'Toa Payoh', 'Marine Parade', 'Geylang',
      'Kallang', 'Bedok', 'Tampines', 'Pasir Ris', 'Sengkang', 'Punggol'
    ]
  },
  {
    code: 'TH',
    name: 'Thailand',
    cities: [
      'Bangkok', 'Chiang Mai', 'Phuket', 'Pattaya', 'Krabi', 'Hua Hin',
      'Koh Samui', 'Ayutthaya', 'Sukhothai', 'Chiang Rai', 'Kanchanaburi',
      'Nakhon Ratchasima', 'Udon Thani', 'Hat Yai', 'Nakhon Si Thammarat',
      'Songkhla', 'Surat Thani', 'Trang', 'Satun', 'Phang Nga', 'Ranong',
      'Chumphon', 'Prachuap Khiri Khan', 'Phetchaburi', 'Samut Sakhon',
      'Samut Songkhram', 'Nakhon Nayok', 'Saraburi', 'Lopburi', 'Singburi',
      'Ang Thong', 'Phra Nakhon Si Ayutthaya', 'Pathum Thani', 'Nonthaburi',
      'Bangkok', 'Samut Prakan', 'Nakhon Pathom', 'Suphan Buri', 'Nakhon Sawan'
    ]
  },
  {
    code: 'MY',
    name: 'Malaysia',
    cities: [
      'Kuala Lumpur', 'Penang', 'Johor Bahru', 'Shah Alam', 'Kota Kinabalu',
      'Kuching', 'Petaling Jaya', 'Klang', 'Ipoh', 'Sandakan', 'Seremban',
      'Kajang', 'Kuantan', 'Alor Setar', 'Sungei Petani', 'Taiping',
      'Kota Bharu', 'Kuala Terengganu', 'Labuan', 'Putrajaya', 'Cyberjaya',
      'Sepang', 'Nilai', 'Port Dickson', 'Melaka', 'Muar', 'Batu Pahat',
      'Kluang', 'Segamat', 'Mersing', 'Pekan', 'Kemaman', 'Dungun',
      'Setiu', 'Besut', 'Pasir Mas', 'Tanah Merah', 'Bachok', 'Kota Bharu'
    ]
  },
  {
    code: 'TR',
    name: 'Turkey',
    cities: [
      'Istanbul', 'Ankara', 'Izmir', 'Bursa', 'Antalya', 'Adana', 'Konya',
      'Gaziantep', 'Şanlıurfa', 'Mersin', 'Kayseri', 'Eskişehir', 'Diyarbakır',
      'Samsun', 'Denizli', 'Adapazarı', 'Malatya', 'Kahramanmaraş', 'Van',
      'Batman', 'Elazığ', 'Kocaeli', 'Manisa', 'Balıkesir', 'Hatay',
      'Aydın', 'Tekirdağ', 'Trabzon', 'Ordu', 'Aksaray', 'Çorum', 'Afyon',
      'Kütahya', 'Amasya', 'Bolu', 'Karaman', 'Giresun', 'Uşak', 'Zonguldak',
      'Mardin', 'Hakkari', 'Şırnak', 'Iğdır', 'Ardahan', 'Artvin', 'Bayburt'
    ]
  }
];

// Get cities for a specific country
export function getCitiesForCountry(countryCode: string): string[] {
  const country = COUNTRIES.find(c => c.code === countryCode);
  return country ? country.cities : [];
}

// Get country name by code
export function getCountryName(countryCode: string): string {
  const country = COUNTRIES.find(c => c.code === countryCode);
  return country ? country.name : countryCode;
}
