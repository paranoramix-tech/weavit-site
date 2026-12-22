from voyage_lib import DIVIDER, Voyage, bullets, heading, location, quote, text


def build(photos):
    v = Voyage("reunion", "La Réunion, du volcan au lagon",
               "Neuf jours pour faire le tour de l'île : les cirques, le volcan, puis le lagon pour reposer les jambes.",
               year=2026, month=10, utc=4, country="La Réunion", country_code="RE", photos=photos)
    v.step("saintdenis", "Saint-Denis", 10, 10, v.place("Saint-Denis", -20.8789, 55.4481, "Saint-Denis"),
           "Arrivée au petit matin, cases créoles et premier pain bouchon gratiné. On n'a tenu qu'une demi-journée avant de filer vers les Hauts.")
    v.step("salazie", "Hell-Bourg", 11, 12, v.place("Hell-Bourg", -21.0650, 55.5250, "Salazie"),
           "Le cirque le plus vert de l'île. Il pleut, il fait beau, il repleut, et tout pousse.", "CAR")
    v.step("cilaos", "Cilaos", 13, 14, v.place("Cilaos", -21.1340, 55.4710, "Cilaos"),
           "Quatre cents virages pour y monter. Au bout, des lentilles, du vin et des remparts tout autour.", "CAR")
    v.step("volcan", "Piton de la Fournaise", 15, 15, v.place("Pas de Bellecombe", -21.2174, 55.6873, "Sainte-Rose"),
           "Réveil à quatre heures pour passer avant les nuages. La Plaine des Sables, c'est Mars avec une route.", "CAR")
    v.step("lagon", "Saint-Gilles et le lagon", 16, 18, v.place("L'Hermitage", -21.0860, 55.2240, "Saint-Paul"),
           "Fin du voyage les pieds dans l'eau : palmes, masque, et plus rien de prévu.", "CAR")

    v.photo("cote", "saintdenis", v.at(10, 10, 30), -20.8740, 55.4350)
    v.photo("hellbourg", "salazie", v.at(11, 11, 15), -21.0650, 55.5250, "cases")
    v.photo("case", "cilaos", v.at(13, 15, 20), -21.1345, 55.4715)
    v.photo("cilaos", "cilaos", v.at(14, 8, 30), -21.1270, 55.4760, "brasrouge")
    v.photo("cascade", "cilaos", v.at(14, 10, 45), -21.1370, 55.4540, "brasrouge")
    v.photo("nuages", "volcan", v.at(15, 5, 50), -21.2100, 55.6500)
    v.photo("route", "volcan", v.at(15, 6, 10), -21.2130, 55.6550)
    v.photo("perroquet", "lagon", v.at(18, 9, 50), -21.0860, 55.2240, "snorkeling")

    minutes = v.walk("volcan", 15, 6, 40, spacing=13, speed=0.75, pause_at=(55.7010, -21.2300), pause_minutes=20)
    v.excursion("cases", "salazie", "Les cases créoles de Hell-Bourg", "VISIT",
                [v.place("Hell-Bourg", -21.0650, 55.5250, "Salazie", "Rue du Général de Gaulle")], 11, "10:30", 120,
                accessMode="FOOT", rating=4, notes="Finir par un gratin de chouchou. C'est la spécialité, et ça réchauffe.")
    v.excursion("brasrouge", "cilaos", "Cascade de Bras Rouge", "HIKE",
                [v.place("Cascade de Bras Rouge", -21.1370, 55.4540, "Cilaos", "Sentier de Bras Rouge")], 14, "09:00", 180,
                transportMode="FOOT", rating=4, notes="Facile à l'aller. Le retour, c'est la même chose, mais en montée.")
    v.excursion("volcan", "volcan", "Vers le cratère Dolomieu", "HIKE",
                [v.place("Pas de Bellecombe", -21.2174, 55.6873, "Sainte-Rose", "Pas de Bellecombe"),
                 v.place("Piton de la Fournaise", -21.2370, 55.7090, "Sainte-Rose", "Sentier du cratère Dolomieu")],
                15, "06:40", minutes, transportMode="FOOT", rating=5, trackSessionId=v.uid("trace"),
                notes="Suivre les marques blanches. De l'eau, une polaire et de la crème solaire : on a eu besoin des trois.")
    v.excursion("marche", "lagon", "Marché de Saint-Pierre", "SHOPPING",
                [v.place("Marché de Saint-Pierre", -21.3420, 55.4720, "Saint-Pierre", "Front de mer")], 17, "07:30", 90,
                accessMode="CAR", rating=5, notes="Le samedi matin. Ananas Victoria, vanille, et des samoussas pour la route.")
    v.excursion("snorkeling", "lagon", "Masque et tuba dans le lagon", "BEACH",
                [v.place("Plage de l'Hermitage", -21.0860, 55.2240, "Saint-Paul", "Plage de l'Hermitage")], 18, "09:00", 150,
                accessMode="FOOT", rating=5, notes="Des chaussures d'eau, et on ne touche pas au corail.")

    v.story("volcan", "volcan", "Avant les nuages", "nuages", 15, [
        text("Quatre heures, le réveil, le noir. Au bout de la route forestière, la terre devient rouge et il n'y a plus un arbre."),
        v.image("route", "La route du volcan"),
        text("Le jour se lève en chemin, et chacun s'arrête où il est. Ensuite, on descend dans l'enclos à la queue leu leu."),
        v.image("nuages", "Au-dessus de la mer de nuages"),
        heading("À prévoir"),
        bullets("Deux litres d'eau par personne", "Une polaire, même en octobre", "Partir avant sept heures"),
        quote("Le volcan, il décide. Nous, on regarde.", "Un marcheur croisé au Formica Leo"),
    ])
    v.story("cilaos", "cilaos", "Quatre cents virages", "cilaos", 14, [
        text("On les a comptés au début. On a arrêté vers soixante, quand quelqu'un a demandé qu'on ouvre la fenêtre."),
        text("Au bout, une petite ville posée au fond d'un cratère vert, avec ses cases peintes et ses lentilles."),
        v.image("case", "Rue principale, fin d'après-midi"),
        v.image("cilaos", "Cilaos au réveil"),
        location("Cilaos", -21.1340, 55.4710),
        DIVIDER,
        text("Demain, on dort à la Plaine des Cafres. Et on met le réveil."),
    ])
    v.write(v.place("La Réunion", -21.1151, 55.5364, "La Réunion"), 10, 18, "cilaos", "COUPLE,NATURE")
