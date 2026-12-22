from voyage_lib import DIVIDER, Voyage, bullets, heading, location, quote, text


def build(photos):
    v = Voyage("ouest-americain", "Red rock road trip",
               "Eleven days, one rental car and about 1,200 miles between Las Vegas and the Grand Canyon.",
               year=2026, month=9, utc=-6, country="United States", country_code="US", photos=photos)
    vegas = v.place("Las Vegas", 36.1147, -115.1728, "Las Vegas")

    v.step("vegas", "Las Vegas", 5, 5, vegas,
           "One night of neon, just long enough to pick up the car, a cooler and far too many snacks.")
    v.step("zion", "Zion", 6, 7, v.place("Zion National Park", 37.2002, -112.9870, "Springdale"),
           "Walls so high that the morning only reaches the river at ten.", "CAR")
    v.step("bryce", "Bryce Canyon", 8, 9, v.place("Bryce Canyon", 37.6283, -112.1677, "Bryce Canyon City"),
           "Thousands of orange spires and a sunrise worth the 5 a.m. alarm. It was freezing. Bring gloves, even in September.", "CAR")
    v.step("monument", "Monument Valley", 10, 11, v.place("Monument Valley", 36.9980, -110.0985, "Oljato-Monument Valley"),
           "The road runs straight at the buttes for miles, and nobody in the car says a word.", "CAR")
    v.step("grandcanyon", "Grand Canyon", 12, 15, v.place("Grand Canyon Village", 36.0544, -112.1401, "Grand Canyon Village"),
           "No photo prepares you for it. We came for one sunset and stayed for three.", "CAR")

    v.photo("vegas", "vegas", v.at(5, 16, 40), 36.1213, -115.1739)
    v.photo("narrows", "zion", v.at(6, 11, 20), 37.2851, -112.9477, "zioncanyon")
    v.photo("zion", "zion", v.at(6, 19, 50), 37.2090, -112.9800)
    v.photo("hoodoos", "bryce", v.at(9, 8, 10), 37.6270, -112.1600, "queens")
    v.photo("buttes", "monument", v.at(10, 17, 10), 36.9830, -110.1110, "valley")
    v.photo("sunrise", "monument", v.at(11, 7, 5), 36.9825, -110.1120)
    v.photo("horseshoe", "grandcanyon", v.at(12, 13, 30), 36.8791, -111.5104, "bend")
    v.photo("rain", "grandcanyon", v.at(12, 17, 45), 36.0500, -112.1200)
    v.photo("canyon", "grandcanyon", v.at(13, 18, 15), 36.0745, -112.1550, "southrim")

    minutes = v.walk("bryce", 9, 7, 30, spacing=14, speed=0.85, pause_at=(-112.1585, 37.6255), pause_minutes=20)
    v.excursion("strip", "vegas", "The Strip by night", "SHOW",
                [v.place("Las Vegas Strip", 36.1126, -115.1739, "Las Vegas", "Las Vegas Boulevard South")], 5, "20:00", 150,
                accessMode="FOOT", rating=3, notes="Fun for one evening. The fountains are free.")
    v.excursion("zioncanyon", "zion", "Zion Canyon Scenic Drive", "VISIT",
                [v.place("Zion Canyon", 37.2592, -112.9512, "Springdale", "Zion Canyon Scenic Drive")], 6, "09:00", 240,
                accessMode="PUBLIC_TRANSPORT", rating=5, notes="Leave the car in Springdale and take the free shuttle.")
    v.excursion("queens", "bryce", "Queen's Garden and Navajo Loop", "HIKE",
                [v.place("Sunrise Point", 37.6295, -112.1630, "Bryce Canyon City", "Sunrise Point"),
                 v.place("Sunset Point", 37.6228, -112.1661, "Bryce Canyon City", "Sunset Point")], 9, "07:30", minutes,
                transportMode="FOOT", rating=5, trackSessionId=v.uid("trace"),
                notes="Go down at Sunrise Point and climb back up at Sunset Point, not the other way round.")
    v.excursion("valley", "monument", "The Valley Drive", "VISIT",
                [v.place("Monument Valley Tribal Park", 36.9825, -110.1120, "Oljato-Monument Valley", "Valley Drive")],
                10, "16:30", 150, accessMode="CAR", rating=5, notes="17 miles of red dirt. Slow down and enjoy the bumps.")
    v.excursion("bend", "grandcanyon", "Horseshoe Bend", "VISIT",
                [v.place("Horseshoe Bend", 36.8791, -111.5104, "Page", "Horseshoe Bend")], 12, "13:00", 60,
                accessMode="CAR", rating=4, notes="On the way from Monument Valley. A short walk in full sun: hat and water.")
    v.excursion("southrim", "grandcanyon", "Sunset on the South Rim", "VISIT",
                [v.place("Hopi Point", 36.0745, -112.1550, "Grand Canyon Village", "Hermit Road")], 13, "17:30", 90,
                accessMode="PUBLIC_TRANSPORT", rating=5, notes="Stay twenty minutes after the sun is gone. Everyone else leaves too early.")

    v.story("road", "monument", "The straightest road", "buttes", 11, [
        text("We had seen this place in a hundred films. It still took us a minute to get out of the car."),
        v.image("buttes", "West Mitten, East Mitten and Merrick Butte"),
        heading("Notes for next time"),
        bullets("Fill the tank before Kayenta", "Book the room with the view a year ahead", "Set the alarm: sunrise beats sunset here"),
        v.image("sunrise", "Just after seven, no one talking"),
        quote("Drive slow. The rocks have been waiting a long time.", "Our guide"),
        location("Monument Valley", 36.9825, -110.1120),
    ])
    v.story("rim", "grandcanyon", "Rain at the Grand Canyon", "canyon", 13, [
        text("It rained all the way from Page. We reached the rim and saw nothing at all: a white wall, and a very sorry ranger."),
        v.image("rain", "Last miles through the forest"),
        text("The next evening the clouds opened for eleven minutes. Everyone on the terrace stopped talking at the same time."),
        v.image("canyon", "Eleven minutes of light"),
        DIVIDER,
        text("We stayed two more days, just in case it happened again."),
    ])
    v.write(v.place("American Southwest", 36.9, -112.5, "Page"), 5, 15, "buttes", "FRIENDS,NATURE,ROAD_TRIP", "CAR")
