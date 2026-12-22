from voyage_lib import DIVIDER, Voyage, bullets, heading, location, quote, text


def build(photos):
    v = Voyage("thailande", "Thailand, north to south",
               "Ten days from the temples of Bangkok to the cliffs of Krabi, with a night train in the middle.",
               year=2026, month=2, utc=7, country="Thailand", country_code="TH", photos=photos)
    bangkok = v.place("Bangkok", 13.7525, 100.4942, "Bangkok")

    v.step("bangkok", "Bangkok", 3, 5, bangkok,
           "Heat, incense and tuk-tuks. We learned to start early, hide at noon and come back out after dark.")
    v.step("ayutthaya", "Ayutthaya", 6, 6, v.place("Ayutthaya", 14.3532, 100.5689, "Ayutthaya"),
           "The old capital, one slow train north of Bangkok. Rent a bicycle: the ruins are flat and far apart.", "TRAIN")
    v.step("chiangmai", "Chiang Mai", 7, 9, v.place("Chiang Mai", 18.7883, 98.9853, "Chiang Mai"),
           "We woke up in the mountains after a night on the sleeper train. Cooler air, quieter streets, better coffee.", "TRAIN")
    v.step("krabi", "Krabi", 10, 12, v.place("Ao Nang", 8.0323, 98.8226, "Krabi"),
           "Limestone cliffs straight out of the sea. The only plan was the time of the next boat.", "PLANE")

    v.photo("storm", "bangkok", v.at(3, 20, 40), 13.7270, 100.5140)
    v.photo("palace", "bangkok", v.at(4, 9, 10), 13.7506, 100.4920, "palace")
    v.photo("chinatown", "bangkok", v.at(4, 19, 40), 13.7403, 100.5088, "chinatown")
    v.photo("traffic", "bangkok", v.at(4, 21, 30), 13.7460, 100.5340)
    v.photo("prang", "ayutthaya", v.at(6, 10, 25), 14.3569, 100.5675, "ruins")
    v.photo("ruins", "ayutthaya", v.at(6, 11, 15), 14.3572, 100.5670, "ruins")
    v.photo("padthai", "chiangmai", v.at(7, 19, 15), 18.7905, 98.9905)
    v.photo("elephant", "chiangmai", v.at(8, 10, 30), 18.9000, 98.8700)
    v.photo("island", "krabi", v.at(10, 16, 0), 7.9500, 98.8100)
    v.photo("longtail", "krabi", v.at(12, 18, 25), 7.7407, 98.7784)

    minutes = v.walk("chiangmai", 8, 16, 10, spacing=8, speed=0.8, pause_at=(98.98735, 18.78985), pause_minutes=15)
    v.excursion("palace", "bangkok", "The Grand Palace", "VISIT",
                [v.place("Grand Palace", 13.7500, 100.4913, "Bangkok", "Na Phra Lan Road")], 4, "08:30", 150,
                accessMode="BOAT", rating=5, notes="Be there when the gates open, and cover your shoulders and knees.")
    v.excursion("chinatown", "bangkok", "Street food in Chinatown", "FOOD",
                [v.place("Yaowarat Road", 13.7403, 100.5088, "Bangkok", "Yaowarat Road")], 4, "19:00", 120,
                accessMode="PUBLIC_TRANSPORT", rating=5, notes="Follow the longest queue. It is never wrong.")
    v.excursion("ruins", "ayutthaya", "The ruins by bicycle", "VISIT",
                [v.place("Wat Mahathat", 14.3569, 100.5675, "Ayutthaya", "Naresuan Road"),
                 v.place("Wat Phra Si Sanphet", 14.3558, 100.5582, "Ayutthaya", "Si Sanphet Road")], 6, "10:00", 240,
                transportMode="BIKE", rating=5, notes="Take twice the water you think you need.")
    v.excursion("oldcity", "chiangmai", "Old city walk", "HIKE",
                [v.place("Tha Phae Gate", 18.7877, 98.9933, "Chiang Mai", "Tha Phae Gate"),
                 v.place("Wat Phra Singh", 18.7885, 98.9822, "Chiang Mai", "Ratchadamnoen Road")], 8, "16:10", minutes,
                transportMode="FOOT", rating=4, trackSessionId=v.uid("trace"),
                notes="From the city gate to Wat Phra Singh. On Sundays the whole street turns into a night market.")
    v.excursion("doisuthep", "chiangmai", "Wat Phra That Doi Suthep", "VISIT",
                [v.place("Doi Suthep", 18.8049, 98.9217, "Chiang Mai", "Wat Phra That Doi Suthep")], 9, "07:00", 180,
                accessMode="CAR", rating=5, notes="309 steps, and the city wakes up below you.")
    v.excursion("railay", "krabi", "Railay Beach", "BEACH",
                [v.place("Railay Beach", 8.0117, 98.8378, "Krabi", "Railay Beach")], 11, "09:30", 360,
                accessMode="BOAT", rating=5, notes="Fifteen minutes by longtail boat. There is no road, and that is the point.")

    v.story("bangkok", "bangkok", "First days in Bangkok", "palace", 5, [
        text("We landed with a list of twenty temples and saw four of them. It was the right number."),
        v.image("palace", "The Grand Palace, already busy at nine"),
        heading("What worked for us"),
        bullets("Temples before ten, air conditioning at noon", "Boats instead of taxis", "Dinner standing up in Chinatown"),
        v.image("storm", "First evening, first storm"),
        quote("No spicy? Then why did you come?", "The lady at the noodle stall"),
        v.image("chinatown", "Yaowarat Road at dinner time"),
        DIVIDER,
        text("Tomorrow, the slow train to Ayutthaya."),
    ])
    v.story("sea", "krabi", "The last boat back", "longtail", 12, [
        text("The boatman pointed at the sky, then at his watch. We asked for ten more minutes. He laughed and lay down in the shade."),
        v.image("island", "Our side of the island"),
        text("By late afternoon the water was flat and the cliffs had turned pink. We came home sunburnt, salty and completely quiet."),
        v.image("longtail", "Longtail boats at sunset"),
        location("Ko Phi Phi Don", 7.7407, 98.7784),
    ])
    v.write(bangkok, 3, 12, "longtail", "FRIENDS,CULTURE")
