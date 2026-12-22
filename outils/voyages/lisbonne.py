from voyage_lib import DIVIDER, Voyage, bullets, heading, location, quote, text


def build(photos):
    v = Voyage("lisbonne", "Lisbonne et la côte",
               "Huit jours entre Lisbonne et l'océan, avec deux sacs et aucun programme après la première étape.",
               year=2026, month=4, utc=1, country="Portugal", country_code="PT", photos=photos, prefix="")
    lisbonne = v.place("Lisbonne", 38.7139, -9.1394, "Lisbonne")

    v.step("lisbonne", "Lisbonne", 12, 13, lisbonne,
           "Pastéis de nata, tram 28 et coucher de soleil sur le Tage. On a vite rangé le plan : il suffit de suivre les rails.")
    v.step("sintra", "Sintra", 14, 15, v.place("Sintra", 38.7979, -9.3906, "Sintra"),
           "Le palais de Pena sort de la brume vers dix heures, d'un coup. Arriver tôt, vraiment.", "TRAIN")
    v.step("cascais", "Cascais", 16, 16, v.place("Cascais", 38.6979, -9.4215, "Cascais"),
           "Une journée à vélo le long de l'océan, jusqu'à la plage de Guincho.", "BIKE")
    v.step("nazare", "Nazaré", 17, 19, v.place("Nazaré", 39.6012, -9.0701, "Nazaré"),
           "Le phare, le vent, et l'océan qui fait un bruit de train.", "CAR")

    v.photo(16, "lisbonne", v.at(12, 11, 40), 38.7147, -9.1326)
    v.photo(14, "lisbonne", v.at(12, 15, 10), 38.7101, -9.1335, "alfama")
    v.photo(5, "lisbonne", v.at(12, 20, 25), 38.6975, -9.1790)
    v.photo(0, "lisbonne", v.at(13, 11, 5), 38.6918, -9.2158, "belem")
    v.photo(8, "lisbonne", v.at(13, 13, 15), 38.6975, -9.2032, "pasteis")
    v.photo(1, "sintra", v.at(14, 10, 20), 38.7876, -9.3906, "pena")
    v.photo(10, "cascais", v.at(16, 14, 30), 38.7290, -9.4760, "guincho")
    v.photo(7, "cascais", v.at(16, 20, 5), 38.7310, -9.4740, "guincho")
    v.photo(2, "nazare", v.at(17, 16, 45), 39.6050, -9.0840, "phare")
    v.photo(3, "nazare", v.at(18, 11, 30), 39.6075, -9.0800)
    v.photo(6, "nazare", v.at(18, 12, 10), 39.6040, -9.0745)

    minutes = v.walk("lisbonne", 12, 14, 50, pause_at=(-9.1302, 38.7122))
    v.excursion("alfama", "lisbonne", "Du Tage au château, à pied", "HIKE",
                [v.place("Praça do Comércio", 38.7076, -9.1366, "Lisbonne", "Praça do Comércio"),
                 v.place("Castelo de São Jorge", 38.7139, -9.1335, "Lisbonne", "Castelo de São Jorge")],
                12, "14:50", minutes, transportMode="FOOT", rating=5, trackSessionId=v.uid("trace"),
                notes="La cathédrale, le miradouro de Santa Luzia, puis le château. Ça monte, mais il y a des bancs.")
    v.excursion("belem", "lisbonne", "Tour de Belém", "VISIT",
                [v.place("Tour de Belém", 38.6916, -9.2160, "Lisbonne", "Tour de Belém")], 13, "10:30", 120,
                accessMode="PUBLIC_TRANSPORT", rating=4, notes="Arriver tôt : la file d'attente s'allonge vite.")
    v.excursion("pasteis", "lisbonne", "Pause pastéis de nata", "FOOD",
                [v.place("Pastéis de Belém", 38.6975, -9.2032, "Lisbonne", "Rua de Belém")], 13, "13:00", 45,
                accessMode="FOOT", rating=5, notes="Deux, encore tièdes. Puis deux autres.")
    v.excursion("pena", "sintra", "Palais de Pena", "VISIT",
                [v.place("Palais de Pena", 38.7876, -9.3906, "Sintra", "Estrada da Pena")], 14, "09:30", 150,
                accessMode="PUBLIC_TRANSPORT", rating=5, notes="Redescendre à pied par le parc, à l'ombre.")
    v.excursion("guincho", "cascais", "Plage de Guincho", "BEACH",
                [v.place("Praia do Guincho", 38.7300, -9.4750, "Cascais", "Praia do Guincho")], 16, "14:00", 360,
                accessMode="BIKE", rating=4)
    v.excursion("phare", "nazare", "Phare de Nazaré", "VISIT",
                [v.place("Phare de Nazaré", 39.6047, -9.0853, "Nazaré", "Farol da Nazaré")], 17, "16:00", 90,
                accessMode="FOOT", rating=5)

    v.story("lisbonne", "lisbonne", "Deux jours à Lisbonne", 16, 13, [
        v.image(16, "Les toits de Lisbonne et le Tage"),
        text("Arrivés en fin de matinée, on a posé les sacs et filé vers le Tage. La ville monte et descend sans arrêt : "
             "on comprend vite pourquoi le tram 28 est si populaire."),
        v.image(14, "Le tram"),
        heading("Ce qu'on a adoré"),
        bullets("Les pastéis de nata encore tièdes", "Le miradouro de Santa Luzia", "Le fado à Mouraria"),
        quote("Le voyage, c'est la vie en version intense.", "Un inconnu croisé au port"),
        v.image(8),
        location("Belém", 38.6916, -9.2160),
        DIVIDER,
        text("Demain, cap sur Sintra."),
    ])
    v.story("vagues", "nazare", "Le jour des grandes vagues", 2, 18, [
        text("On nous avait dit que ce n'était pas la saison. On est montés au phare quand même, pour la vue."),
        v.image(2, "Un point blanc dans l'écume"),
        text("Il a fallu dix minutes pour comprendre que ce point, là-bas, était quelqu'un. Autour de nous, plus personne ne parlait."),
        quote("Ici, on ne regarde pas la mer. C'est elle qui vous regarde.", "Un pêcheur, sur le muret"),
        v.image(6, "La plage, vue du haut de la falaise"),
    ])
    v.write(lisbonne, 12, 19, 16, "COUPLE,CULTURE")
