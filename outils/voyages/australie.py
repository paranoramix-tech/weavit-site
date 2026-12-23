from voyage_lib import DIVIDER, Voyage, bullets, heading, location, quote, text

# Gros voyage (seize jours, une centaine de photos) pour éprouver le livre photo et le lien partagé : photos dans une
# excursion ou rattachées à l'étape seule, portraits, panoramas, excursions sans photo, excursion restée « à faire ».
NSW, VIC = "New South Wales", "Victoria"


def build(photos):
    v = Voyage("australie", "Australie, de Sydney aux Grampians",
               "Seize jours et 2 600 kilomètres au volant, à gauche : l'océan d'un côté, les eucalyptus de l'autre.",
               year=2026, month=3, utc=11, country="Australie", country_code="AU", photos=photos, photo_px=1920)

    v.step("sydney", "Sydney", 7, 9, v.place("Sydney", -33.8688, 151.2093, "Sydney"),
           "Trois jours pour digérer le décalage horaire. On a surtout marché, pris des ferries et mangé au bord de l'eau.")
    v.step("bleues", "Blue Mountains", 10, 11, v.place("Katoomba", -33.7150, 150.3110, "Katoomba"),
           "On récupère la voiture et on monte vers l'ouest. L'air sent l'eucalyptus, et l'horizon est bleu pour de vrai.", "CAR")
    v.step("kiama", "Kiama et Jervis Bay", 12, 13, v.place("Kiama", -34.6710, 150.8540, "Kiama"),
           "Retour à la mer par la Grand Pacific Drive. Un arrêt tous les vingt kilomètres, et aucun regret.", "CAR")
    v.step("bermagui", "Bermagui", 14, 14, v.place("Bermagui", -36.4190, 150.0640, "Bermagui"),
           "Un petit port, un motel, des huîtres. L'étape la plus calme du voyage.", "CAR")
    v.step("lakes", "Lakes Entrance", 15, 15, v.place("Lakes Entrance", -37.8810, 147.9810, "Lakes Entrance"),
           "On passe dans le Victoria sans s'en apercevoir. Les bateaux de pêche rentrent, les pélicans attendent.", "CAR")
    v.step("prom", "Wilsons Promontory et Phillip Island", 16, 18, v.place("Tidal River", -39.0300, 146.3210, "Tidal River"),
           "La pointe sud du continent. Des plages vides, des wombats au camping et du vent, beaucoup de vent.", "CAR")
    v.step("melbourne", "Melbourne", 18, 19, v.place("Melbourne", -37.8136, 144.9631, "Melbourne"),
           "Le tram, le café, les ruelles peintes. On a rendu les chaussures de marche pour deux jours.", "CAR")
    v.step("ocean", "Great Ocean Road", 20, 21, v.place("Apollo Bay", -38.7570, 143.6690, "Apollo Bay"),
           "La route qu'on était venus chercher. 240 kilomètres, des virages, des falaises, et des arrêts sans arrêt.", "CAR")
    v.step("grampians", "Grampians", 22, 22, v.place("Halls Gap", -37.1370, 142.5190, "Halls Gap"),
           "Dernière étape, loin de la mer : du grès, des kangourous sur le terrain de cricket et une dernière montée.", "CAR")

    # Sydney
    v.photo("centre", "sydney", v.at(7, 21, 0), -33.8705, 151.2090)
    v.photo("pitt-street", "sydney", v.at(7, 11, 45), -33.8700, 151.2080)
    v.photo("wynyard", "sydney", v.at(7, 12, 10), -33.8660, 151.2060)
    v.photo("barangaroo", "sydney", v.at(7, 14, 30), -33.8610, 151.2015)
    v.photo("opera-ecailles", "sydney", v.at(7, 16, 40), -33.8568, 151.2153, "opera")
    v.photo("opera-voiles", "sydney", v.at(7, 17, 5), -33.8575, 151.2150, "opera")
    v.photo("otarie", "sydney", v.at(7, 18, 55), -33.8562, 151.2155, "opera")
    v.photo("opera-salle", "sydney", v.at(7, 17, 50), -33.8570, 151.2152, "opera")
    v.photo("opera-soir", "sydney", v.at(7, 19, 12), -33.8580, 151.2170, "opera")
    v.photo("rocks", "sydney", v.at(8, 10, 10), -33.8590, 151.2090, "rocks")
    v.photo("rocks-rue", "sydney", v.at(8, 10, 40), -33.8595, 151.2085, "rocks")
    v.photo("pont-passerelle", "sydney", v.at(8, 11, 30), -33.8530, 151.2105, "pont")
    v.photo("pont", "sydney", v.at(8, 19, 20), -33.8500, 151.2125)
    v.photo("luna-park", "sydney", v.at(8, 12, 35), -33.8478, 151.2098, "pont")
    v.photo("cockatoo-island", "sydney", v.at(8, 15, 20), -33.8470, 151.1710, "ferry")
    v.photo("sydney-panorama", "sydney", v.at(8, 17, 10), -33.8590, 151.2290, "ferry")
    v.photo("sydney-baie", "sydney", v.at(8, 18, 50), -33.8455, 151.2050)
    v.photo("lumieres", "sydney", v.at(8, 20, 30), -33.8650, 151.2070)
    v.photo("bondi-1", "sydney", v.at(9, 7, 32), -33.8915, 151.2767, "cotier")
    v.photo("bondi-piscine", "sydney", v.at(9, 7, 44), -33.8950, 151.2745, "cotier")
    v.photo("tamarama", "sydney", v.at(9, 8, 5), -33.9005, 151.2715, "cotier")
    v.photo("bronte", "sydney", v.at(9, 8, 30), -33.9037, 151.2690, "cotier")
    v.photo("coogee-vue", "sydney", v.at(9, 9, 32), -33.9180, 151.2590, "cotier")
    v.photo("coogee", "sydney", v.at(9, 9, 41), -33.9205, 151.2580, "cotier")
    v.photo("south-coogee", "sydney", v.at(9, 11, 0), -33.9310, 151.2600)
    v.photo("koala", "sydney", v.at(9, 14, 10), -33.8430, 151.2410, "taronga")
    v.photo("koala-2", "sydney", v.at(9, 14, 25), -33.8432, 151.2412, "taronga")
    v.photo("jardin", "sydney", v.at(9, 19, 30), -33.8640, 151.2170)
    v.photo("loriquet", "sydney", v.at(9, 17, 5), -33.8645, 151.2168)
    v.photo("jardin-chinois", "sydney", v.at(9, 12, 20), -33.8765, 151.2030)
    v.photo("rameurs", "sydney", v.at(9, 19, 5), -33.8915, 151.2780)

    v.excursion("opera", "sydney", "L'Opéra, dehors et dedans", "MONUMENT",
                [v.place("Opéra de Sydney", -33.8568, 151.2153, "Sydney", "Bennelong Point")], 7, "16:30", 165,
                accessMode="FOOT", rating=5, notes="Prendre la visite guidée de la grande salle. Et regarder les marches, derrière : il y a une otarie.")
    v.excursion("rocks", "sydney", "Marché des Rocks", "MARKET",
                [v.place("The Rocks", -33.8593, 151.2087, "Sydney", "George Street")], 8, "10:00", 75,
                accessMode="FOOT", rating=4, notes="Le week-end seulement.")
    v.excursion("pont", "sydney", "Traversée du Harbour Bridge", "WALK",
                [v.place("Harbour Bridge", -33.8570, 151.2075, "Sydney", "Cumberland Street"),
                 v.place("Luna Park", -33.8478, 151.2098, "Milsons Point", "Olympic Drive")], 8, "11:20", 80,
                transportMode="FOOT", rating=5, notes="La passerelle est gratuite. L'escalier se cache dans Cumberland Street.")
    v.excursion("ferry", "sydney", "En ferry jusqu'à Cockatoo Island", "BOAT_TRIP",
                [v.place("Circular Quay", -33.8612, 151.2110, "Sydney", "Alfred Street"),
                 v.place("Cockatoo Island", -33.8470, 151.1710, "Sydney")], 8, "14:30", 170,
                transportMode="BOAT", rating=4, notes="Même tarif qu'un bus, avec la meilleure vue de la ville.")
    marche = v.walk("sydney", 9, 7, 30, name="coogee", spacing=14, speed=1.0, pause_at=(151.2680, -33.9035), pause_minutes=35)
    v.excursion("cotier", "sydney", "Sentier côtier de Bondi à Coogee", "HIKE",
                [v.place("Bondi Beach", -33.8915, 151.2743, "Bondi Beach", "Notts Avenue"),
                 v.place("Bronte", -33.9035, 151.2680, "Bronte", "Bronte Road"),
                 v.place("Coogee Beach", -33.9200, 151.2580, "Coogee", "Arden Street")], 9, "07:30", marche,
                accessMode="PUBLIC_TRANSPORT", transportMode="FOOT", rating=5, trackSessionId=v.uid("trace-coogee"),
                notes="Partir tôt : à dix heures, plus un coin d'ombre. Petit déjeuner à Bronte, à mi-chemin.")
    v.excursion("taronga", "sydney", "Zoo de Taronga", "ZOO",
                [v.place("Taronga Zoo", -33.8430, 151.2410, "Mosman", "Bradleys Head Road")], 9, "13:30", 150,
                accessMode="BOAT", rating=4, notes="Les koalas dorment vingt heures par jour. On a vérifié.")

    # Blue Mountains
    v.photo("lennox", "bleues", v.at(10, 10, 15), -33.7620, 150.6340)
    v.photo("bleues", "bleues", v.at(10, 15, 0), -33.7325, 150.3120, "soeurs")
    v.photo("katoomba-1", "bleues", v.at(10, 13, 10), -33.7300, 150.3160)
    v.photo("katoomba-2", "bleues", v.at(10, 20, 30), -33.7303, 150.3089)
    v.photo("katoomba-3", "bleues", v.at(11, 16, 40), -33.7276, 150.3030)
    v.photo("lincoln", "bleues", v.at(10, 18, 40), -33.7330, 150.3730, "lincoln")
    v.photo("breenhold", "bleues", v.at(11, 10, 30), -33.5050, 150.3830, "jardins")
    v.photo("hartley", "bleues", v.at(11, 14, 20), -33.5450, 150.1750)
    falaises = v.walk("bleues", 10, 14, 0, name="katoomba", spacing=13, speed=0.8, pause_at=(150.31202, -33.73272), pause_minutes=25)
    v.excursion("soeurs", "bleues", "Falaises de Katoomba et Three Sisters", "HIKE",
                [v.place("Leura Cascades", -33.7219, 150.3225, "Leura", "Cliff Drive"),
                 v.place("Echo Point", -33.7327, 150.3120, "Katoomba", "Echo Point Road"),
                 v.place("Katoomba Falls", -33.7276, 150.3030, "Katoomba", "Cliff Drive")], 10, "14:00", falaises,
                accessMode="CAR", transportMode="FOOT", rating=5, trackSessionId=v.uid("trace-katoomba"),
                notes="Prince Henry Cliff Walk. Un belvédère tous les deux cents mètres, on finit par ne plus compter.")
    v.excursion("lincoln", "bleues", "Coucher de soleil à Lincoln's Rock", "SUNSET",
                [v.place("Lincoln's Rock", -33.7330, 150.3730, "Wentworth Falls", "Little Switzerland Drive")], 10, "18:15", 60,
                accessMode="CAR", rating=5, notes="Pas de barrière. On s'assoit loin du bord, et c'est très bien aussi.")
    v.excursion("jardins", "bleues", "Jardins de Mount Wilson", "PARK",
                [v.place("Breenhold Gardens", -33.5050, 150.3830, "Mount Wilson", "The Avenue")], 11, "10:00", 90,
                accessMode="CAR", rating=4)

    # Kiama et Jervis Bay
    v.photo("stanwell-2", "kiama", v.at(12, 9, 55), -34.2285, 150.9905, "corniche")
    v.photo("sea-cliff-1", "kiama", v.at(12, 10, 25), -34.2540, 150.9740, "corniche")
    v.photo("sea-cliff-2", "kiama", v.at(12, 10, 45), -34.2560, 150.9735, "corniche")
    v.photo("symbio-1", "kiama", v.at(12, 12, 0), -34.1920, 150.9770, "symbio")
    v.photo("symbio-2", "kiama", v.at(12, 12, 40), -34.1922, 150.9772, "symbio")
    v.photo("bombo", "kiama", v.at(12, 19, 5), -34.6500, 150.8600, "bombo")
    v.photo("kiama", "kiama", v.at(13, 7, 5), -34.6720, 150.8610)
    v.photo("jervis", "kiama", v.at(13, 19, 5), -35.1500, 150.7000)
    v.photo("milton-1", "kiama", v.at(13, 13, 10), -35.3160, 150.4360)
    v.excursion("corniche", "kiama", "Grand Pacific Drive", "SCENIC_DRIVE",
                [v.place("Bald Hill", -34.2290, 150.9900, "Stanwell Tops", "Lawrence Hargrave Drive"),
                 v.place("Sea Cliff Bridge", -34.2550, 150.9738, "Clifton", "Lawrence Hargrave Drive")], 12, "09:30", 90,
                transportMode="CAR", rating=5, notes="Se garer après le pont et revenir à pied. En voiture, c'est fini en vingt secondes.")
    v.excursion("symbio", "kiama", "Parc animalier Symbio", "WILDLIFE",
                [v.place("Symbio Wildlife Park", -34.1920, 150.9770, "Helensburgh", "Lawrence Hargrave Drive")], 12, "11:30", 105,
                accessMode="CAR", rating=4)
    v.excursion("bombo", "kiama", "Orgues basaltiques de Bombo", "VIEWPOINT",
                [v.place("Bombo Headland", -34.6500, 150.8600, "Kiama", "Cliff Drive")], 12, "18:40", 45,
                accessMode="CAR", rating=5, notes="À marée basse seulement : les vagues passent entre les colonnes.")
    v.excursion("jervis", "kiama", "Baignade à Jervis Bay", "BEACH",
                [v.place("Jervis Bay", -35.1500, 150.7000, "Jervis Bay")], 13, "09:45", 150,
                accessMode="CAR", rating=5, notes="Le sable crisse sous les pieds, comme de la neige.")

    # Bermagui
    v.photo("bermagui", "bermagui", v.at(14, 19, 20), -36.4200, 150.0720)
    v.photo("bemboka", "bermagui", v.at(14, 14, 10), -36.6300, 149.5700)

    # Lakes Entrance
    v.photo("lakes-1", "lakes", v.at(15, 14, 20), -37.8800, 147.9900)
    v.photo("lakes-port", "lakes", v.at(15, 15, 5), -37.8812, 147.9760, "port")
    v.photo("lakes-peche", "lakes", v.at(15, 15, 20), -37.8813, 147.9750, "port")
    v.photo("lakes-port-2", "lakes", v.at(15, 15, 35), -37.8815, 147.9740, "port")
    v.photo("lakes-couleur", "lakes", v.at(15, 15, 50), -37.8814, 147.9735, "port")
    v.photo("lakes-soir", "lakes", v.at(15, 19, 20), -37.8820, 147.9820)
    v.excursion("port", "lakes", "Le port de pêche", "WALK",
                [v.place("Bullock Island", -37.8820, 147.9730, "Lakes Entrance", "Bullock Island Road")], 15, "15:00", 60,
                accessMode="FOOT", rating=4, notes="Acheter le poisson directement au bateau, puis chercher un barbecue public. Il y en a partout.")

    # Wilsons Promontory
    v.photo("prom", "prom", v.at(16, 14, 30), -39.0250, 146.3150)
    v.photo("oberon", "prom", v.at(16, 17, 40), -39.0370, 146.3420, "oberon")
    v.photo("oberon-cote", "prom", v.at(16, 18, 10), -39.0372, 146.3425, "oberon")
    v.photo("venus-1", "prom", v.at(17, 19, 40), -38.7060, 145.8000)
    v.photo("venus-2", "prom", v.at(17, 19, 25), -38.7065, 145.8010)
    v.photo("pyramid", "prom", v.at(18, 7, 5), -38.5340, 145.2180, "pyramid")
    v.excursion("oberon", "prom", "Mont Oberon", "HIKE",
                [v.place("Mount Oberon", -39.0370, 146.3420, "Tidal River", "Telegraph Track")], 16, "16:45", 130,
                accessMode="CAR", transportMode="FOOT", rating=5, notes="3,4 km de montée régulière, et les cent dernières marches dans le rocher. Coupe-vent obligatoire.")
    v.excursion("pyramid", "prom", "Pyramid Rock", "VIEWPOINT",
                [v.place("Pyramid Rock", -38.5340, 145.2180, "Ventnor", "Pyramid Rock Road")], 18, "06:50", 45,
                accessMode="CAR", rating=4, notes="Avant le lever du soleil. Personne sur la passerelle, à part deux wallabies.")
    v.excursion("manchots", "prom", "Parade des manchots", "WILDLIFE",
                [v.place("Penguin Parade", -38.5060, 145.1500, "Summerlands", "Ventnor Road")], 17, "19:30", 90,
                accessMode="CAR", status="PLANNED", notes="Complet ce soir-là. À réserver bien avant, pour la prochaine fois.")

    # Melbourne
    v.photo("marche-sud", "melbourne", v.at(18, 10, 20), -37.8320, 144.9560)
    v.photo("shrine", "melbourne", v.at(18, 11, 15), -37.8305, 144.9734)
    v.photo("melb-pont", "melbourne", v.at(18, 11, 50), -37.8195, 144.9680)
    v.photo("melb-gare", "melbourne", v.at(18, 12, 10), -37.8183, 144.9671)
    v.photo("flinders", "melbourne", v.at(18, 21, 5), -37.8180, 144.9675)
    v.photo("hosier-1", "melbourne", v.at(18, 13, 30), -37.8165, 144.9690, "ruelles")
    v.photo("hosier-2", "melbourne", v.at(18, 13, 40), -37.8166, 144.9691, "ruelles")
    v.photo("hosier-3", "melbourne", v.at(18, 13, 50), -37.8168, 144.9692, "ruelles")
    v.photo("manchester-lane", "melbourne", v.at(18, 14, 30), -37.8160, 144.9655, "ruelles")
    v.photo("ngv", "melbourne", v.at(18, 15, 40), -37.8226, 144.9689, "ngv")
    v.photo("ngv-2", "melbourne", v.at(18, 16, 10), -37.8227, 144.9690, "ngv")
    v.photo("melb-skyline", "melbourne", v.at(18, 19, 30), -37.8230, 144.9640)
    v.photo("southbank", "melbourne", v.at(18, 20, 50), -37.8215, 144.9650)
    v.photo("marche-qv", "melbourne", v.at(19, 9, 30), -37.8076, 144.9568, "marche")
    v.photo("biblio", "melbourne", v.at(19, 11, 0), -37.8098, 144.9652)
    v.photo("melb-flinders", "melbourne", v.at(19, 11, 40), -37.8178, 144.9660)
    v.photo("melb-2", "melbourne", v.at(18, 13, 45), -37.8167, 144.969, "ruelles")
    v.photo("melb-3", "melbourne", v.at(19, 12, 20), -37.8145, 144.9630)
    v.photo("fitzroy", "melbourne", v.at(19, 13, 15), -37.8063, 144.9830)
    v.photo("brighton", "melbourne", v.at(19, 16, 0), -37.9180, 144.9860, "brighton")
    v.photo("princes-pier", "melbourne", v.at(19, 19, 0), -37.8400, 144.9270)
    v.photo("brighton-paddle", "melbourne", v.at(19, 19, 25), -37.9170, 144.9850, "brighton")
    v.photo("melb-4", "melbourne", v.at(19, 12, 40), -37.8104, 144.9631)
    v.excursion("ruelles", "melbourne", "Street art dans les ruelles", "STREET_ART",
                [v.place("Hosier Lane", -37.8166, 144.9691, "Melbourne", "Hosier Lane"),
                 v.place("Manchester Lane", -37.8160, 144.9655, "Melbourne", "Manchester Lane")], 18, "13:15", 90,
                transportMode="FOOT", rating=5, notes="Les murs changent toutes les semaines. Nos photos sont sûrement déjà recouvertes.")
    v.excursion("ngv", "melbourne", "National Gallery of Victoria", "MUSEUM",
                [v.place("NGV International", -37.8226, 144.9689, "Melbourne", "St Kilda Road")], 18, "15:15", 105,
                accessMode="FOOT", rating=4, notes="Collections gratuites. S'allonger par terre sous le plafond de vitraux, tout le monde le fait.")
    v.excursion("marche", "melbourne", "Queen Victoria Market", "FOOD_MARKET",
                [v.place("Queen Victoria Market", -37.8076, 144.9568, "Melbourne", "Queen Street")], 19, "09:00", 90,
                accessMode="PUBLIC_TRANSPORT", rating=5, notes="Fermé le lundi et le mercredi. Le camion à beignets vaut la file d'attente.")
    v.excursion("brighton", "melbourne", "Cabines de Brighton", "BEACH",
                [v.place("Brighton Beach", -37.9180, 144.9860, "Brighton", "Esplanade")], 19, "15:45", 225,
                accessMode="PUBLIC_TRANSPORT", rating=4)

    # Great Ocean Road
    v.photo("torquay", "ocean", v.at(20, 8, 50), -38.3300, 144.3200, "surf")
    v.photo("torquay-surf", "ocean", v.at(20, 9, 10), -38.3400, 144.3230, "surf")
    v.photo("bells", "ocean", v.at(20, 10, 0), -38.3710, 144.2830, "surf")
    v.photo("camion", "ocean", v.at(20, 12, 30), -38.6350, 143.8900)
    v.photo("apollo-1", "ocean", v.at(20, 14, 0), -38.7560, 143.6720)
    v.photo("apollo-3", "ocean", v.at(20, 14, 15), -38.7565, 143.6730)
    v.photo("apollo-port", "ocean", v.at(20, 14, 40), -38.7590, 143.6790)
    v.photo("apollo-casiers", "ocean", v.at(20, 14, 50), -38.7592, 143.6795)
    v.photo("otway", "ocean", v.at(20, 16, 10), -38.8560, 143.5120, "otway")
    v.photo("hopetoun", "ocean", v.at(21, 9, 20), -38.6680, 143.5680, "hopetoun")
    v.photo("apotres-parking", "ocean", v.at(21, 11, 40), -38.6640, 143.1050, "apotres")
    v.photo("apotres", "ocean", v.at(21, 11, 55), -38.6655, 143.1045, "apotres")
    v.photo("apotres-2", "ocean", v.at(21, 12, 5), -38.6657, 143.1043, "apotres")
    v.photo("apotres-3", "ocean", v.at(21, 12, 15), -38.6658, 143.1042, "apotres")
    v.photo("apotres-4", "ocean", v.at(21, 12, 25), -38.6659, 143.1040, "apotres")
    v.photo("apotres-5", "ocean", v.at(21, 12, 40), -38.6660, 143.1038, "apotres")
    v.photo("aiguille", "ocean", v.at(21, 13, 0), -38.6662, 143.1035, "apotres")
    v.photo("apotres-barriere", "ocean", v.at(21, 13, 10), -38.6663, 143.1033, "apotres")
    v.photo("london-bridge", "ocean", v.at(21, 15, 30), -38.6220, 142.9320, "arche")
    v.photo("martyrs", "ocean", v.at(21, 16, 10), -38.6070, 142.8620, "arche")
    v.photo("peterborough", "ocean", v.at(21, 16, 45), -38.6030, 142.8780)
    v.photo("perdu", "ocean", v.at(21, 19, 20), -38.6655, 143.1045)
    v.excursion("surf", "ocean", "Torquay et Bells Beach", "SURFING",
                [v.place("Torquay", -38.3400, 144.3230, "Torquay", "The Esplanade"),
                 v.place("Bells Beach", -38.3710, 144.2830, "Bells Beach", "Bells Boulevard")], 20, "08:45", 105,
                transportMode="CAR", rating=4, notes="On a regardé. Les vagues étaient deux fois plus hautes que nous.")
    v.excursion("otway", "ocean", "Phare du cap Otway", "MONUMENT",
                [v.place("Cape Otway Lightstation", -38.8560, 143.5120, "Cape Otway", "Lighthouse Road")], 20, "15:45", 75,
                accessMode="CAR", rating=4, notes="Rouler doucement sur la petite route : les koalas dorment au-dessus.")
    v.excursion("hopetoun", "ocean", "Hopetoun Falls", "WATERFALL",
                [v.place("Hopetoun Falls", -38.6680, 143.5680, "Beech Forest", "Hopetoun Falls Road")], 21, "09:00", 60,
                accessMode="CAR", rating=5, notes="Deux cents marches, des fougères plus hautes que nous et personne.")
    v.excursion("apotres", "ocean", "Les Douze Apôtres", "VIEWPOINT",
                [v.place("Twelve Apostles", -38.6655, 143.1045, "Princetown", "Great Ocean Road")], 21, "11:30", 110,
                accessMode="CAR", rating=5, notes="Ils ne sont plus que sept ou huit, selon l'endroit où l'on se place.")
    v.excursion("arche", "ocean", "London Bridge et la baie des Martyrs", "SCENIC_DRIVE",
                [v.place("London Bridge", -38.6220, 142.9320, "Port Campbell", "Great Ocean Road"),
                 v.place("Bay of Martyrs", -38.6070, 142.8620, "Peterborough", "Great Ocean Road")], 21, "15:15", 75,
                transportMode="CAR", rating=5)

    # Grampians
    v.photo("warrnambool", "ocean", v.at(21, 14, 20), -38.62, 142.996)
    v.photo("port-fairy", "grampians", v.at(22, 7, 10), -38.3900, 142.2520)
    v.photo("kangourou", "grampians", v.at(22, 18, 50), -37.1390, 142.5200)
    sommet = v.walk("grampians", 22, 14, 30, name="pinnacle", spacing=9, speed=0.65, pause_at=(142.51339, -37.15869), pause_minutes=10)
    v.excursion("pinnacle", "grampians", "The Pinnacle", "HIKE",
                [v.place("Wonderland", -37.1506, 142.5029, "Halls Gap", "Wonderland Road"),
                 v.place("The Pinnacle", -37.1602, 142.5157, "Halls Gap")], 22, "14:30", sommet,
                accessMode="CAR", transportMode="FOOT", rating=5, trackSessionId=v.uid("trace-pinnacle"),
                notes="On passe par le Grand Canyon, en modèle réduit, puis par une faille large comme les épaules.")

    v.story("sydney", "sydney", "Premier soir à Sydney", "opera-ecailles", 9, [
        text("On devait se coucher tôt, à cause du décalage. On est quand même descendus voir l'Opéra. Une otarie s'était installée sur les marches, au bord de l'eau."),
        v.image("otarie", "Cherchez l'otarie"),
        text("On croyait connaître ce bâtiment. De près, les voiles sont couvertes de petites tuiles, comme des écailles."),
        v.image("opera-ecailles", "Plus d'un million de tuiles"),
        heading("Nos trois jours en bref"),
        bullets("Le pont à pied, à l'aller", "Le ferry pour le retour", "Bondi à sept heures, pas à midi"),
        v.image("sydney-panorama", "Depuis le ferry"),
        quote("Le meilleur moyen de visiter Sydney, c'est de rater son arrêt.", "Un marin du ferry"),
        v.image("sydney-baie", "McMahons Point, juste avant la nuit"),
    ])
    v.story("bleues", "bleues", "Pourquoi elles sont bleues", "lincoln", 11, [
        text("C'est l'huile des eucalyptus. Elle s'évapore, et la lumière fait le reste. On nous l'a expliqué trois fois dans la journée, avec la même fierté."),
        v.image("lincoln", "Lincoln's Rock, face à la vallée"),
        text("Le sentier longe le bord pendant cinq kilomètres. On avait prévu une heure, on en a mis plus de deux."),
        v.image("katoomba-2", "Le motel de Katoomba, impossible à rater"),
        location("Lincoln's Rock", -33.7330, 150.3730),
    ])
    v.story("cote", "kiama", "La route au-dessus de l'eau", "sea-cliff-1", 13, [
        text("Le Sea Cliff Bridge ne traverse rien. Il contourne la falaise, au-dessus des vagues, parce que l'ancienne route recevait trop de rochers."),
        v.image("sea-cliff-1", "Sea Cliff Bridge"),
        v.image("bombo", "Bombo, juste après le coucher du soleil"),
        text("Le soir, poisson et frites sur un banc. Les mouettes connaissaient déjà le menu."),
    ])
    v.story("melbourne", "melbourne", "Deux jours sans voiture", "hosier-1", 19, [
        text("On l'a laissée au garage et on a pris le tram. Dans le centre, il est gratuit : on y monte sans savoir où il va, c'est encore mieux."),
        v.image("hosier-1", "Hosier Lane"),
        v.image("melb-pont", "Les rameurs, vus de Princes Bridge"),
        heading("Où l'on retournerait"),
        bullets("Queen Victoria Market, pour les beignets", "La NGV, pour le plafond", "Brighton, pour la lumière du soir"),
        v.image("brighton", "Les cabines de Brighton"),
        quote("Ici, on ne demande pas un café. On demande lequel.", "Le serveur de Manchester Lane"),
    ])
    v.story("ocean", "ocean", "Compter les Apôtres", "apotres-3", 21, [
        text("Ils étaient neuf quand on leur a donné ce nom. L'un d'eux s'est effondré en 2005. Alors tout le monde compte, et personne ne trouve pareil."),
        v.image("apotres-3", "Les Douze Apôtres"),
        text("On est repartis vers l'ouest, puis on a fait demi-tour. Quarante minutes de route pour revenir au même endroit, au coucher du soleil."),
        v.image("perdu", "Le demi-tour valait le coup"),
        location("Twelve Apostles", -38.6655, 143.1045),
        DIVIDER,
        text("Demain, on tourne le dos à la mer."),
    ])
    v.story("fin", "grampians", "Dernière montée", "kangourou", 22, [
        text("On n'a presque pas de photos de cette journée. Il faisait chaud, on avait les mains prises par les rochers, et en haut on s'est juste assis."),
        text("En redescendant, une trentaine de kangourous broutaient sur le terrain de sport. Personne ne les regardait, à part nous."),
        v.image("kangourou", "Halls Gap, à l'heure du dîner"),
        DIVIDER,
        text("2 614 kilomètres au compteur. Pas une seule fois à droite."),
    ])
    v.write(v.place("Australie", -35.5, 146.5, "Australie"), 7, 22, "apotres-3", "ROAD_TRIP,COUPLE,NATIONAL_PARKS,SEASIDE", "CAR")
