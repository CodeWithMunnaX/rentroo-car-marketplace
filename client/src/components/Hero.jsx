import React, { useMemo, useState } from "react";
import { assets } from "../assets/data";
import { useAppContext } from "../context/AppContext";
import DateRangePicker from "./DateRangePicker";

const Hero = () => {
  const { navigate, searchedCities, setSearchedCities, axios, getToken, user, cars } = useAppContext();
  const [destination, setDestination] = useState("");
  const [dates, setDates] = useState({ pickUp: null, dropOff: null });

  // Real numbers from the live listings, not marketing figures
  const stats = useMemo(() => {
    const rentals = cars.filter((c) => c.price?.rent);
    return {
      cars: cars.length,
      cities: new Set(cars.map((c) => c.city)).size,
      agencies: new Set(cars.map((c) => c.agency?._id)).size,
      from: rentals.length ? Math.min(...rentals.map((c) => c.price.rent)) : null,
    };
  }, [cars]);
  const cityOptions = useMemo(() => [...new Set([...searchedCities, ...cars.map((c) => c.city)])], [cars, searchedCities]);

  const onSearch = async (e) => {
    e.preventDefault();
    const city = destination.trim();
    navigate(`/listing?destination=${encodeURIComponent(city)}`);
    if (!city) return;
    setSearchedCities((prev) => [...prev.filter((c) => c.toLowerCase() !== city.toLowerCase()), city].slice(-3));
    if (user) {
      axios
        .post("/api/user/store-recent-search", { recentSearchedCities: city }, { headers: { Authorization: `Bearer ${await getToken()}` } })
        .catch(() => {});
    }
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-primaryOne to-white">
      <div className="max-padd-container relative grid lg:grid-cols-[1.05fr_1fr] gap-10 items-center pt-28 pb-14">
        <div className="fade-up">
          <span className="eyebrow bg-white ring-1 ring-solid/15 rounded-full px-4 py-1.5">
            Self-drive rentals · Used cars for sale
          </span>
          <h1 className="mt-5 leading-[1.1] max-w-2xl">
            Rent a self-drive car from an agency <span className="text-solid">near you</span>
          </h1>
          <p className="mt-4 text-base max-w-xl">
            Compare cars from local rental agencies, see the full price for your dates before you book,
            then pay online with UPI or card, or pay the agency at pick-up.
          </p>

          <form onSubmit={onSearch} className="mt-8 bg-white rounded-2xl p-3 grid grid-cols-1 md:grid-cols-[1fr_1.6fr_auto] gap-3 ring-1 ring-slate-900/5 shadow-lift">
            <label htmlFor="destinationInput" className="flex flex-col rounded-xl px-4 py-2.5 bg-primary border border-transparent focus-within:border-solid focus-within:bg-white transition cursor-text">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-gray-50">
                <img src={assets.pin} alt="" width={14} /> City
              </span>
              <input
                onChange={(e) => setDestination(e.target.value)}
                value={destination}
                list="destinations"
                id="destinationInput"
                type="text"
                className="w-full bg-transparent mt-0.5 text-sm font-semibold text-black outline-none placeholder:text-slate-400"
                placeholder="Patna, Delhi, Pune…"
                autoComplete="off"
              />
              <datalist id="destinations">
                {cityOptions.map((city) => <option value={city} key={city} />)}
              </datalist>
            </label>
            <DateRangePicker variant="hero" pickUp={dates.pickUp} dropOff={dates.dropOff} onChange={setDates} />
            <button type="submit" className="flexCenter gap-2 rounded-xl bg-solid hover:bg-solidDark transition text-white font-semibold py-3 px-6 cursor-pointer">
              <img src={assets.search} alt="" width={18} className="invert" />
              Search
            </button>
          </form>

          {stats.cars > 0 && (
            <dl className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-sm">
              <div><dt className="text-gray-50">Cars listed</dt><dd className="text-xl font-bold text-black">{stats.cars}</dd></div>
              <div><dt className="text-gray-50">Cities</dt><dd className="text-xl font-bold text-black">{stats.cities}</dd></div>
              <div><dt className="text-gray-50">Agencies</dt><dd className="text-xl font-bold text-black">{stats.agencies}</dd></div>
              {stats.from && <div><dt className="text-gray-50">Rent from</dt><dd className="text-xl font-bold text-black">₹{stats.from.toLocaleString("en-IN")}/day</dd></div>}
            </dl>
          )}
        </div>

        <div className="relative">
          <img src={assets.hero} alt="A blue car on the Durgapur Expressway" className="w-full aspect-[4/3] object-cover rounded-3xl shadow-lift" />
          <div className="absolute -bottom-5 left-5 card px-4 py-3 flex items-center gap-3 max-w-[85%]">
            <div className="h-10 w-10 rounded-full bg-primaryThree text-green-700 flexCenter font-bold">₹</div>
            <div>
              <h5 className="text-sm">Price shown up front</h5>
              <p className="text-xs">Daily rent × days. Nothing added at checkout.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
