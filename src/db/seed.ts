import "dotenv/config";
import { db } from "./index";
import {
  users,
  destinations,
  tours,
  bookings,
  reviews,
  favorites,
  newsletterSubscribers,
} from "./schema";
import bcrypt from "bcryptjs";

const img = (id: number, file?: string) =>
  `https://images.pexels.com/photos/${id}/${file ?? `pexels-photo-${id}.jpeg`}?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1600`;

const IMGS = {
  egyptA: img(15127135), egyptB: img(15127207),
  dubaiA: img(19664340), dubaiB: img(32410197, "pexels-photo-32410197.png"),
  maldivesA: img(3293192), maldivesB: img(27099922),
  parisA: img(16998649), parisB: img(16823628),
  swissA: img(35309605), swissB: img(32396289),
  baliA: img(27306497), baliB: img(35386129),
  cappA: img(14814433), cappB: img(30370450),
  santA: img(161815, "santorini-oia-greece-water-161815.jpeg"), santB: img(15532995),
  tokyoA: img(18996952), tokyoB: img(30944529),
  morA: img(998655), morB: img(15260622),
};

const day = (offset: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d;
};

async function main() {
  console.log("Seeding TRAVELORA database...");

  await db.delete(bookings);
  await db.delete(reviews);
  await db.delete(favorites);
  await db.delete(tours);
  await db.delete(destinations);
  await db.delete(users);

  /* ── users ─────────────────────────────────────────────── */
  const pwAdmin = bcrypt.hashSync("Admin@123", 10);
  const pwUser = bcrypt.hashSync("User@123", 10);
  const insertedUsers = await db
    .insert(users)
    .values([
      { name: "Omar Hassan", email: "admin@travelora.com", phone: "+20 100 200 3000", password: pwAdmin, role: "admin", country: "Egypt" },
      { name: "Sara Ahmed", email: "sara@example.com", phone: "+20 111 222 3333", password: pwUser, country: "Egypt" },
      { name: "James Miller", email: "james@example.com", phone: "+1 415 555 0123", password: pwUser, country: "United States" },
      { name: "Layla Karim", email: "layla@example.com", phone: "+971 50 555 0182", password: pwUser, country: "UAE" },
      { name: "Chen Wei", email: "chen@example.com", phone: "+86 138 0000 1122", password: pwUser, country: "China" },
      { name: "Amira Fathi", email: "amira@example.com", phone: "+20 122 345 6789", password: pwUser, country: "Egypt" },
    ])
    .returning();
  const [admin, sara, james, layla, chen, amira] = insertedUsers;

  /* ── destinations ──────────────────────────────────────── */
  const dests = await db
    .insert(destinations)
    .values([
      { name: "Cairo & Giza", country: "Egypt", description: "Where ancient wonders meet the Nile — pyramids, sphinx and timeless bazaars.", image: IMGS.egyptA, rating: "4.8" },
      { name: "Dubai", country: "United Arab Emirates", description: "A futuristic skyline rising from the desert — luxury, shopping and golden dunes.", image: IMGS.dubaiA, rating: "4.9" },
      { name: "Maldives", country: "Maldives", description: "Overwater villas, coral reefs and the clearest turquoise water on Earth.", image: IMGS.maldivesA, rating: "4.9" },
      { name: "Paris", country: "France", description: "The city of light — art, romance, cafés and the iconic Eiffel Tower.", image: IMGS.parisA, rating: "4.7" },
      { name: "Swiss Alps", country: "Switzerland", description: "Snow-capped peaks, emerald lakes and the world's most scenic railways.", image: IMGS.swissA, rating: "4.9" },
      { name: "Bali", country: "Indonesia", description: "Island of the gods — jungle temples, rice terraces and spiritual calm.", image: IMGS.baliA, rating: "4.8" },
      { name: "Cappadocia", country: "Turkey", description: "Fairy chimneys and sunrise skies filled with hundreds of hot-air balloons.", image: IMGS.cappA, rating: "4.8" },
      { name: "Santorini", country: "Greece", description: "Whitewashed villages perched above a deep-blue volcanic caldera.", image: IMGS.santA, rating: "4.8" },
      { name: "Tokyo", country: "Japan", description: "Neon streets, ancient shrines and the most exciting food scene in Asia.", image: IMGS.tokyoA, rating: "4.7" },
      { name: "Marrakech", country: "Morocco", description: "Spice markets, palaces and gateway to the golden Sahara desert.", image: IMGS.morA, rating: "4.6" },
    ])
    .returning();
  const D = Object.fromEntries(dests.map((d) => [d.name, d.id])) as Record<string, number>;

  /* ── tours ─────────────────────────────────────────────── */
  const T = (partial: Partial<typeof tours.$inferInsert> & Pick<typeof tours.$inferInsert, "destinationId" | "title" | "price" | "durationDays" | "category" | "image">) =>
    ({
      description: "",
      gallery: [],
      availableSeats: 18,
      rating: "4.8",
      reviewsCount: 0,
      hotel: "5★ premium hotel, breakfast included",
      transportation: "Private A/C transfers & domestic flights",
      guide: "Licensed English-speaking expert guide",
      includes: ["Airport pickup & drop-off", "4–5★ accommodation", "Daily breakfast", "All entrance fees", "Professional tour guide", "Travel insurance"],
      notIncluded: ["International flights", "Visa fees", "Personal expenses", "Tips & gratuities"],
      itinerary: [],
      featured: false,
      ...partial,
    } satisfies typeof tours.$inferInsert);

  const insertedTours = await db
    .insert(tours)
    .values([
      T({
        destinationId: D["Cairo & Giza"], title: "Pyramids & Nile Luxury Explorer", price: 1899, durationDays: 8, category: "luxury", image: IMGS.egyptA, featured: true, rating: "4.9", availableSeats: 14,
        description: "Eight days of pharaonic grandeur — stand before the Great Pyramid at sunrise, sail the Nile on a 5-star cruise from Luxor to Aswan, and dine under the stars beside the Sphinx.",
        gallery: [IMGS.egyptA, IMGS.egyptB, IMGS.morA],
        hotel: "Marriott Mena House — pyramid-view rooms",
        itinerary: [
          { day: 1, title: "Arrival in Cairo", description: "VIP airport meet & greet, transfer to hotel, welcome dinner on the Nile." },
          { day: 2, title: "Giza Pyramids & Sphinx", description: "Sunrise entry to the plateau, camel ride, and Grand Egyptian Museum." },
          { day: 3, title: "Old Cairo", description: "Coptic Cairo, the Citadel and a guided walk through Khan El-Khalili bazaar." },
          { day: 4, title: "Fly to Luxor", description: "Karnak Temple complex and Luxor Temple by night, board Nile cruise." },
          { day: 5, title: "Valley of the Kings", description: "Royal tombs, Hatshepsut temple and Colossi of Memnon." },
          { day: 6, title: "Sailing to Edfu & Kom Ombo", description: "Full-day sailing with temple stops and sunset on deck." },
          { day: 7, title: "Aswan & Philae", description: "Philae Temple, felucca ride around Elephantine Island, Nubian village." },
          { day: 8, title: "Departure", description: "Breakfast, optional Abu Simbel extension, transfer to airport." },
        ],
      }),
      T({
        destinationId: D["Cairo & Giza"], title: "Cairo City Break & Museum Gems", price: 649, durationDays: 4, category: "budget", image: IMGS.egyptB,
        description: "A smart 4-day city break covering Cairo's essentials — pyramids, museum treasures and street-food tasting — designed for maximum experience on a budget.",
        gallery: [IMGS.egyptB, IMGS.egyptA],
        hotel: "4★ downtown hotel near Tahrir Square",
        itinerary: [
          { day: 1, title: "Arrival", description: "Airport transfer, evening Nile corniche walk." },
          { day: 2, title: "Pyramids Day", description: "Giza plateau, Sphinx and panoramic viewpoint." },
          { day: 3, title: "Museum & Old Cairo", description: "Egyptian Museum, Coptic quarter, local food tour." },
          { day: 4, title: "Departure", description: "Souvenir stop at Khan El-Khalili, airport transfer." },
        ],
      }),
      T({
        destinationId: D["Dubai"], title: "Dubai Skyline & Desert Safari", price: 1299, durationDays: 5, category: "adventure", image: IMGS.dubaiA, featured: true, rating: "4.8", availableSeats: 22,
        description: "From the 148th floor of Burj Khalifa to dune-bashing at golden hour — five days of adrenaline and glamour in the city of the future.",
        gallery: [IMGS.dubaiA, IMGS.dubaiB],
        hotel: "4★ hotel on Sheikh Zayed Road",
        transportation: "Private transfers + 4x4 desert convoy",
        itinerary: [
          { day: 1, title: "Arrival & Marina", description: "Check-in, Dubai Marina yacht cruise at sunset." },
          { day: 2, title: "Old & New Dubai", description: "Al Fahidi district, abra ride, Gold Souk, Dubai Frame." },
          { day: 3, title: "Burj Khalifa & Mall", description: "At The Top observation deck, Dubai Mall & fountain show." },
          { day: 4, title: "Desert Safari", description: "Dune bashing, sandboarding, camel ride, BBQ camp dinner show." },
          { day: 5, title: "Departure", description: "Breakfast, Miracle Garden photo stop, airport transfer." },
        ],
      }),
      T({
        destinationId: D["Dubai"], title: "Dubai Royal Luxury Escape", price: 2499, durationDays: 6, category: "luxury", image: IMGS.dubaiB, rating: "4.9", availableSeats: 10,
        description: "The ultimate white-glove Dubai: Palm Jumeirah suite, private yacht, helicopter tour and dinner in the dunes at a private royal camp.",
        gallery: [IMGS.dubaiB, IMGS.dubaiA],
        hotel: "5★ Palm Jumeirah resort — sea-view suite",
        transportation: "Chauffeured luxury car + helicopter transfer",
        itinerary: [
          { day: 1, title: "VIP Arrival", description: "Fast-track immigration, chauffeured transfer to The Palm." },
          { day: 2, title: "Helicopter & Skyline", description: "12-min helicopter tour, Burj Khalifa sunset lounge." },
          { day: 3, title: "Private Yacht Day", description: "Half-day yacht around Palm Jumeirah & Burj Al Arab." },
          { day: 4, title: "Desert Royale", description: "Private platinum safari with falconry and fine-dining camp." },
          { day: 5, title: "Leisure & Spa", description: "Free morning, award-winning spa ritual, farewell dinner." },
          { day: 6, title: "Departure", description: "Chauffeured airport transfer." },
        ],
      }),
      T({
        destinationId: D["Maldives"], title: "Maldives Overwater Honeymoon", price: 3899, durationDays: 7, category: "honeymoon", image: IMGS.maldivesA, featured: true, rating: "5.0", availableSeats: 8,
        description: "Seven nights suspended over a turquoise lagoon — candlelit beach dinners, couple spa rituals, dolphin cruise and a private sandbank picnic made for two.",
        gallery: [IMGS.maldivesA, IMGS.maldivesB, IMGS.santB],
        hotel: "5★ overwater villa with private pool",
        transportation: "Seaplane transfers included",
        itinerary: [
          { day: 1, title: "Seaplane Arrival", description: "Welcome champagne, lagoon villa check-in, sunset walk." },
          { day: 2, title: "Lagoon Day", description: "Snorkeling the house reef, floating breakfast." },
          { day: 3, title: "Dolphin Cruise", description: "Sunset dhoni cruise with dolphin watching." },
          { day: 4, title: "Couples Spa", description: "Overwater spa ritual and private beach dinner." },
          { day: 5, title: "Sandbank Picnic", description: "Private sandbank escape with gourmet picnic." },
          { day: 6, title: "Free Day", description: "Diving, fishing or pure relaxation — your choice." },
          { day: 7, title: "Departure", description: "Seaplane back to Malé with lasting memories." },
        ],
      }),
      T({
        destinationId: D["Maldives"], title: "Maldives Family Island Resort", price: 2699, durationDays: 6, category: "family", image: IMGS.maldivesB, rating: "4.8",
        description: "A worry-free family island week — kids club, glass-bottom boat, gentle snorkel lagoons and family beach villas steps from the water.",
        gallery: [IMGS.maldivesB, IMGS.maldivesA],
        hotel: "Family beach villa — interconnecting rooms",
        itinerary: [
          { day: 1, title: "Arrival", description: "Speedboat transfer, island orientation, beach games." },
          { day: 2, title: "Marine Discovery", description: "Glass-bottom boat + guided family snorkel." },
          { day: 3, title: "Island Exploration", description: "Local island visit, Maldivian cooking class." },
          { day: 4, title: "Water Sports", description: "Kayaks, paddleboards and banana boat fun." },
          { day: 5, title: "Free Day", description: "Kids club for little ones, spa for parents." },
          { day: 6, title: "Departure", description: "Farewell breakfast, speedboat to Malé." },
        ],
      }),
      T({
        destinationId: D["Paris"], title: "Paris Romance & Art Week", price: 2199, durationDays: 7, category: "honeymoon", image: IMGS.parisA, featured: true, rating: "4.8", availableSeats: 16,
        description: "A week in the world's most romantic city — skip-the-line Louvre, Seine dinner cruise, Montmartre at dusk and a day among Champagne vineyards.",
        gallery: [IMGS.parisA, IMGS.parisB, IMGS.santA],
        hotel: "Boutique 4★ hotel in Saint-Germain",
        itinerary: [
          { day: 1, title: "Bonjour Paris", description: "Champagne welcome, evening Seine walk." },
          { day: 2, title: "Icons", description: "Eiffel Tower summit, Trocadéro, Champs-Élysées." },
          { day: 3, title: "Louvre & Tuileries", description: "Skip-the-line Louvre highlights tour, garden stroll." },
          { day: 4, title: "Montmartre", description: "Artists' square, Sacré-Cœur, cabaret evening." },
          { day: 5, title: "Champagne Day Trip", description: "Reims cathedral and two champagne house tastings." },
          { day: 6, title: "Versailles", description: "Palace of Versailles and royal gardens." },
          { day: 7, title: "Au Revoir", description: "Farewell brunch, airport transfer." },
        ],
      }),
      T({
        destinationId: D["Paris"], title: "Paris on a Budget: Highlights", price: 899, durationDays: 4, category: "budget", image: IMGS.parisB, rating: "4.6", availableSeats: 25,
        description: "The essential Paris in four smart days — all the icons, picnic lunches by the Seine and insider free-entry secrets from local guides.",
        gallery: [IMGS.parisB, IMGS.parisA],
        hotel: "Central 3★ hotel near metro",
        itinerary: [
          { day: 1, title: "Arrival", description: "Metro welcome pack, Latin Quarter evening walk." },
          { day: 2, title: "Grand Icons", description: "Eiffel Tower (2nd floor), Arc de Triomphe, Seine cruise." },
          { day: 3, title: "Art & Neighborhoods", description: "Musée d'Orsay, Le Marais food stops, Montmartre sunset." },
          { day: 4, title: "Departure", description: "Croissant breakfast, airport shuttle." },
        ],
      }),
      T({
        destinationId: D["Swiss Alps"], title: "Swiss Alps Grand Train Journey", price: 3499, durationDays: 9, category: "luxury", image: IMGS.swissA, featured: true, rating: "4.9", availableSeats: 12,
        description: "Nine days aboard legendary panoramic trains — Glacier Express, Jungfraujoch 'Top of Europe', lake cruises and grand alpine hotels.",
        gallery: [IMGS.swissA, IMGS.swissB, IMGS.parisB],
        hotel: "Historic 5★ grand alpine hotels",
        transportation: "First-class panoramic rail + lake steamers",
        itinerary: [
          { day: 1, title: "Zurich Arrival", description: "Old-town walk, lakeside welcome dinner." },
          { day: 2, title: "Lucerne", description: "Chapel Bridge, Mount Rigi cogwheel, lake cruise." },
          { day: 3, title: "Interlaken", description: "Harder Kulm viewpoint, Brienz turquoise lake." },
          { day: 4, title: "Jungfraujoch", description: "Top of Europe — glaciers, ice palace, Sphinx terrace." },
          { day: 5, title: "Zermatt", description: "Car-free village beneath the Matterhorn." },
          { day: 6, title: "Gornergrat", description: "Cog railway to 3,089m for Matterhorn sunrise." },
          { day: 7, title: "Glacier Express", description: "The slowest express on Earth — 291 bridges, 91 tunnels." },
          { day: 8, title: "St. Moritz", description: "Alpine glamour, lake walk, fondue farewell." },
          { day: 9, title: "Departure", description: "Rail transfer to Zurich airport." },
        ],
      }),
      T({
        destinationId: D["Swiss Alps"], title: "Swiss Family Adventure", price: 2299, durationDays: 7, category: "family", image: IMGS.swissB, rating: "4.7",
        description: "Alpine thrills for all ages — toboggan runs, easy summit cable cars, chocolate factory visit and farm stays the kids will never forget.",
        gallery: [IMGS.swissB, IMGS.swissA],
        hotel: "Family alpine lodges & farm stay",
        itinerary: [
          { day: 1, title: "Arrival in Lucerne", description: "Lakeside stroll, Swiss Museum of Transport." },
          { day: 2, title: "Mount Pilatus", description: "Dragon Ride cable car + world's steepest cogwheel." },
          { day: 3, title: "Interlaken Fun", description: "Adventure park, boat on Lake Brienz." },
          { day: 4, title: "Chocolate & Cheese", description: "Maison Cailler chocolate factory + Gruyères village." },
          { day: 5, title: "Toboggan Day", description: "Alpine coaster and summer toboggan runs." },
          { day: 6, title: "Farm Experience", description: "Alpine farm stay — cheese-making & animals." },
          { day: 7, title: "Departure", description: "Scenic rail back, airport transfer." },
        ],
      }),
      T({
        destinationId: D["Bali"], title: "Bali Spiritual & Jungle Retreat", price: 1499, durationDays: 8, category: "adventure", image: IMGS.baliA, featured: true, rating: "4.9", availableSeats: 15,
        description: "Reset your soul in the Island of the Gods — jungle yoga, hidden waterfalls, sacred water temples and sunrise atop Mount Batur volcano.",
        gallery: [IMGS.baliA, IMGS.baliB, IMGS.tokyoB],
        hotel: "Jungle eco-resort in Ubud + beachfront Sanur",
        itinerary: [
          { day: 1, title: "Welcome to Ubud", description: "Flower bath ritual, rice-field dinner." },
          { day: 2, title: "Temples & Terraces", description: "Tegalalang terraces, Tirta Empul water blessing." },
          { day: 3, title: "Mount Batur Sunrise", description: "2am volcano trek, sunrise breakfast above clouds." },
          { day: 4, title: "Waterfall Circuit", description: "Tibumana & Tukad Cepung hidden falls." },
          { day: 5, title: "Jungle Yoga & Spa", description: "Morning yoga shala, Balinese massage." },
          { day: 6, title: "Uluwatu", description: "Cliff temple, Kecak fire dance at sunset." },
          { day: 7, title: "Beach Day", description: "Sanur beach, seafood farewell dinner." },
          { day: 8, title: "Departure", description: "Airport transfer with blessings." },
        ],
      }),
      T({
        destinationId: D["Bali"], title: "Bali Family Beach & Culture", price: 1199, durationDays: 7, category: "family", image: IMGS.baliB, rating: "4.7", availableSeats: 20,
        description: "Gentle adventures for the whole family — monkey forest, easy snorkel bays, Bali safari park and beachfront resort downtime.",
        gallery: [IMGS.baliB, IMGS.baliA],
        hotel: "Beachfront family resort, Nusa Dua",
        itinerary: [
          { day: 1, title: "Arrival", description: "Resort check-in, beach sunset." },
          { day: 2, title: "Monkey Forest", description: "Ubud monkey forest + art market." },
          { day: 3, title: "Safari Park", description: "Bali Safari & Marine Park full day." },
          { day: 4, title: "Snorkel Bay", description: "Blue Lagoon gentle snorkeling." },
          { day: 5, title: "Water Palace", description: "Tirta Gangga palace & village walk." },
          { day: 6, title: "Free Beach Day", description: "Resort pools, kids activities." },
          { day: 7, title: "Departure", description: "Airport transfer." },
        ],
      }),
      T({
        destinationId: D["Cappadocia"], title: "Cappadocia Balloon Magic", price: 1099, durationDays: 5, category: "adventure", image: IMGS.cappA, featured: true, rating: "4.9", availableSeats: 18,
        description: "Wake before dawn as a hundred balloons rise over fairy chimneys — cave hotels, underground cities and valleys painted rose-gold at sunset.",
        gallery: [IMGS.cappA, IMGS.cappB, IMGS.morB],
        hotel: "Cave suite hotel in Göreme",
        itinerary: [
          { day: 1, title: "Arrival", description: "Cave hotel check-in, Göreme sunset point." },
          { day: 2, title: "Hot-Air Balloon", description: "Sunrise balloon flight + Red & Rose valley hike." },
          { day: 3, title: "Underground City", description: "Derinkuyu underground city, Ihlara gorge walk." },
          { day: 4, title: "Open-Air Museum", description: "Göreme frescoes, pottery workshop in Avanos." },
          { day: 5, title: "Departure", description: "Last sunrise terrace coffee, airport transfer." },
        ],
      }),
      T({
        destinationId: D["Santorini"], title: "Santorini Sunset Honeymoon", price: 2599, durationDays: 6, category: "honeymoon", image: IMGS.santA, featured: true, rating: "4.9", availableSeats: 10,
        description: "Six days of Aegean romance — caldera-view suites, private catamaran sunset cruise, volcanic hot springs and wine tasting in cliffside vineyards.",
        gallery: [IMGS.santA, IMGS.santB, IMGS.parisA],
        hotel: "Caldera-view suite with private plunge pool",
        itinerary: [
          { day: 1, title: "Arrival in Oia", description: "Suite check-in, first legendary sunset." },
          { day: 2, title: "Villages", description: "Oia & Imerovigli photo walk, cliffside dinner." },
          { day: 3, title: "Catamaran Cruise", description: "Private sailing — hot springs, swim stops, sunset BBQ." },
          { day: 4, title: "Wine & History", description: "Akrotiri ruins, Santo Wines tasting." },
          { day: 5, title: "Beach Day", description: "Red Beach & Perissa black-sand beach." },
          { day: 6, title: "Departure", description: "Farewell breakfast, port transfer." },
        ],
      }),
      T({
        destinationId: D["Tokyo"], title: "Tokyo Neon & Tradition", price: 2399, durationDays: 8, category: "adventure", image: IMGS.tokyoA, rating: "4.8", availableSeats: 16,
        description: "From Senso-ji's lanterns to Shibuya's neon scramble — sushi masterclasses, teamLab art, Mt. Fuji views and Kyoto's golden pavilion in one epic week.",
        gallery: [IMGS.tokyoA, IMGS.tokyoB, IMGS.baliA],
        hotel: "4★ Shinjuku hotel + 1 night ryokan",
        transportation: "Shinkansen bullet train + metro pass",
        itinerary: [
          { day: 1, title: "Arrival", description: "Shinjuku night walk, izakaya welcome dinner." },
          { day: 2, title: "Old Tokyo", description: "Senso-ji temple, Nakamise street, Tokyo Skytree." },
          { day: 3, title: "Pop Culture", description: "Shibuya crossing, Harajuku, teamLab Planets." },
          { day: 4, title: "Mt. Fuji Day", description: "Lake Kawaguchi, Chureito pagoda viewpoint." },
          { day: 5, title: "Kyoto by Bullet Train", description: "Fushimi Inari 1000 gates, Gion geisha district." },
          { day: 6, title: "Golden Kyoto", description: "Kinkaku-ji, bamboo grove, tea ceremony." },
          { day: 7, title: "Sushi & Shopping", description: "Tsukiji outer market sushi class, Ginza free time." },
          { day: 8, title: "Departure", description: "Airport express transfer." },
        ],
      }),
      T({
        destinationId: D["Marrakech"], title: "Morocco Imperial Cities & Sahara", price: 1599, durationDays: 9, category: "adventure", image: IMGS.morB, rating: "4.7", availableSeats: 18,
        description: "Nine days through Morocco's soul — Marrakech souks, Fes medina, blue-washed Chefchaouen and a night in a luxury Sahara camp under a billion stars.",
        gallery: [IMGS.morB, IMGS.morA, IMGS.egyptA],
        hotel: "Riads & luxury desert camp",
        itinerary: [
          { day: 1, title: "Marrakech", description: "Jemaa el-Fnaa square, rooftop mint tea." },
          { day: 2, title: "Palaces & Gardens", description: "Bahia Palace, Majorelle garden, souk tour." },
          { day: 3, title: "Atlas Mountains", description: "Berber villages, Ourika valley waterfalls." },
          { day: 4, title: "Aït Benhaddou", description: "Kasbah film-set wonder, Ouarzazate." },
          { day: 5, title: "Sahara Camp", description: "Camel caravan into Erg Chebbi dunes, desert camp night." },
          { day: 6, title: "Desert Sunrise", description: "Sandboarding, drive to Fes via Ziz valley." },
          { day: 7, title: "Fes Medina", description: "Tanneries, madrasas, world's oldest university." },
          { day: 8, title: "Chefchaouen", description: "The blue pearl city, golden-hour photo walk." },
          { day: 9, title: "Departure", description: "Transfer to Casablanca airport." },
        ],
      }),
    ])
    .returning();

  /* ── bookings ──────────────────────────────────────────── */
  const bk = (userIdx: number, tourIdx: number, travelInDays: number, people: number, status: string, createdDaysAgo: number) => {
    const t = insertedTours[tourIdx];
    const u = insertedUsers[userIdx];
    return {
      bookingNumber: `TRV-${(100001 + Math.floor(Math.random() * 8999) + userIdx * 7 + tourIdx * 13).toString().padStart(6, "0")}${userIdx}${tourIdx}`,
      userId: u.id,
      tourId: t.id,
      travelDate: day(travelInDays),
      people,
      totalPrice: t.price * people,
      status,
      name: u.name,
      email: u.email,
      phone: u.phone ?? "",
      country: u.country ?? "",
      specialRequests: people > 2 ? "Rooms close together, please." : "",
      createdAt: day(-createdDaysAgo),
    };
  };

  await db.insert(bookings).values([
    bk(1, 0, 21, 2, "confirmed", 6),
    bk(2, 4, 35, 2, "confirmed", 12),
    bk(3, 2, 14, 4, "pending", 2),
    bk(4, 8, 48, 2, "pending", 1),
    bk(5, 10, -40, 2, "completed", 55),
    bk(1, 13, -25, 2, "completed", 40),
    bk(2, 15, -60, 3, "completed", 80),
    bk(3, 5, 30, 3, "confirmed", 9),
    bk(4, 12, 10, 2, "pending", 3),
    bk(5, 6, -15, 2, "completed", 30),
    bk(1, 3, 60, 2, "pending", 4),
    bk(2, 1, 18, 5, "cancelled", 20),
  ]);

  /* ── reviews ───────────────────────────────────────────── */
  const rv = (userIdx: number, tourIdx: number, rating: number, comment: string, daysAgo: number) => ({
    userId: insertedUsers[userIdx].id,
    tourId: insertedTours[tourIdx].id,
    rating,
    comment,
    createdAt: day(-daysAgo),
  });

  await db.insert(reviews).values([
    rv(1, 10, 5, "Life-changing week in Bali. The Mount Batur sunrise trek was worth every step — our guide Wayan was phenomenal.", 12),
    rv(5, 0, 5, "The Nile cruise exceeded every expectation. Standing alone at the pyramids at sunrise is something I'll never forget.", 28),
    rv(2, 4, 5, "Perfect honeymoon. Private pool over the lagoon, dolphin cruise at sunset — TRAVELORA thought of everything.", 18),
    rv(3, 8, 5, "The Glacier Express day alone was worth the price. Flawless organization from start to finish.", 22),
    rv(4, 12, 5, "Watching the balloons rise over Cappadocia from our cave terrace... absolutely magical. Highly recommend!", 15),
    rv(1, 13, 5, "Oia at sunset with our own plunge pool — the most romantic trip of our lives.", 30),
    rv(2, 15, 4, "Long drives but the Sahara camp night made it all worth it. Stars like I've never seen.", 45),
    rv(3, 2, 4, "Desert safari was a blast! Kids still talk about the dune bashing. Great value for money.", 33),
    rv(5, 6, 5, "Paris in a week, zero stress. Skip-the-line Louvre saved us hours. The champagne day trip was divine.", 26),
    rv(4, 9, 5, "The kids loved the toboggan runs and chocolate factory. Perfect family balance of fun and rest.", 19),
    rv(2, 0, 5, "Second trip with TRAVELORA and they keep raising the bar. Egyptologist guide was world-class.", 14),
    rv(3, 4, 5, "We're already planning our next anniversary here. Sandbank picnic was straight out of a movie.", 21),
    rv(1, 8, 4, "Switzerland on rails is the only way to travel. Comfortable, scenic, unforgettable.", 24),
    rv(4, 10, 5, "The water blessing ceremony brought tears to my eyes. Bali healed something in me.", 16),
    rv(5, 12, 5, "Balloon flight got canceled day one due to wind — the team rebooked us seamlessly for day two. True professionals.", 11),
    rv(1, 6, 4, "Great budget option — saw everything essential without the fluff. Metro welcome pack was a nice touch.", 27),
  ]);

  // sync reviewsCount on tours
  for (const t of insertedTours) {
    const count = (await db.select().from(reviews)).filter((r) => r.tourId === t.id).length;
    if (count > 0) {
      const { sql } = await import("drizzle-orm");
      await db.execute(sql`UPDATE tours SET reviews_count = ${count} WHERE id = ${t.id}`);
    }
  }

  /* ── favorites & newsletter ────────────────────────────── */
  await db.insert(favorites).values([
    { userId: sara.id, tourId: insertedTours[0].id },
    { userId: sara.id, tourId: insertedTours[4].id },
    { userId: sara.id, tourId: insertedTours[13].id },
    { userId: james.id, tourId: insertedTours[8].id },
    { userId: james.id, tourId: insertedTours[14].id },
    { userId: layla.id, tourId: insertedTours[12].id },
    { userId: amira.id, tourId: insertedTours[10].id },
    { userId: amira.id, tourId: insertedTours[4].id },
  ]);

  await db.insert(newsletterSubscribers).values([
    { email: "sara@example.com" },
    { email: "james@example.com" },
    { email: "traveler@wanderlust.com" },
  ]);

  console.log("Seed complete ✔");
  console.log(`  users: ${insertedUsers.length} | destinations: ${dests.length} | tours: ${insertedTours.length}`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
