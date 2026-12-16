import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { useClerk } from "@clerk/clerk-react";
import toast from "react-hot-toast";
import { assets } from "../assets/data";
import CarImages from "../components/CarImages";
import DateRangePicker from "../components/DateRangePicker";
import { useAppContext } from "../context/AppContext";
import { daysBetween } from "../utils/dates";

const fmt = (n) => Number(n || 0).toLocaleString("en-IN");

const Spec = ({ icon, label, value }) => (
  <div className="flex items-center gap-3 rounded-xl bg-primary px-4 py-3">
    <img src={icon} alt="" width={20} />
    <div>
      <p className="text-[11px] uppercase tracking-wide font-semibold">{label}</p>
      <h5 className="text-sm">{value}</h5>
    </div>
  </div>
);

const CarDetails = () => {
  const { currency, navigate, axios, getToken, user } = useAppContext();
  const { openSignIn } = useClerk();
  const { id } = useParams();
  const [car, setCar] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ready | missing
  const [pickUpDate, setPickUpDate] = useState(null);
  const [dropOffDate, setDropOffDate] = useState(null);
  const [quote, setQuote] = useState(null); // { isAvailable, days, totalPrice }
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    setStatus("loading");
    axios
      .get(`/api/cars/${id}`)
      .then(({ data }) => {
        if (!active) return;
        setCar(data.car);
        setStatus("ready");
      })
      .catch(() => active && setStatus("missing"));
    return () => {
      active = false;
    };
  }, [axios, id]);

  const canRent = Boolean(car?.price?.rent) && car?.isAvailable;
  const days = daysBetween(pickUpDate, dropOffDate);

  const checkAvailability = async () => {
    if (!pickUpDate || !dropOffDate) return toast.error("Choose pick-up and drop-off dates first");
    if (pickUpDate >= dropOffDate) return toast.error("Drop-off must be after pick-up");
    setBusy(true);
    try {
      const { data } = await axios.post("/api/bookings/check-availability", { car: id, pickUpDate, dropOffDate });
      setQuote(data);
      if (!data.isAvailable) toast.error("Already booked for these dates. Try other dates.");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  };

  const book = async () => {
    if (!user) return openSignIn();
    setBusy(true);
    try {
      const { data } = await axios.post(
        "/api/bookings/book",
        { car: id, pickUpDate, dropOffDate },
        { headers: { Authorization: `Bearer ${await getToken()}` } }
      );
      toast.success(`Booked for ${data.days} day${data.days > 1 ? "s" : ""}. Pay now or at pick-up.`);
      navigate("/my-bookings");
    } catch (error) {
      toast.error(error.message);
      setQuote(null);
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (quote?.isAvailable) book();
    else checkAvailability();
  };

  if (status === "loading") {
    return (
      <div className="bg-primary pt-28 pb-16">
        <div className="max-padd-container grid md:grid-cols-[5fr_4fr] gap-6">
          <div className="card h-[520px] animate-pulse" />
          <div className="card h-[420px] animate-pulse" />
        </div>
      </div>
    );
  }

  if (status === "missing") {
    return (
      <div className="bg-primary pt-32 pb-24">
        <div className="max-padd-container card p-10 text-center max-w-xl">
          <h3>This car isn't listed any more</h3>
          <p className="mt-2">The agency may have removed it. Have a look at the other cars.</p>
          <Link to="/listing" className="btn-solid inline-block mt-6">Browse cars</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-primary">
      <div className="max-padd-container pt-24 pb-16">
        <nav className="text-xs font-semibold text-gray-50 mb-4 flex gap-2">
          <Link to="/" className="hover:text-solid">Home</Link> /
          <Link to="/listing" className="hover:text-solid">Cars</Link> /
          <span className="text-black line-clamp-1">{car.title}</span>
        </nav>
        <div className="flex flex-col-reverse md:flex-row gap-6">
          {/* INFO */}
          <div className="flex-[5] flex flex-col gap-6">
            <div className="card p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="eyebrow bg-primaryOne rounded-full px-3 py-1">{car.bodyType}</span>
                {car.isAvailable ? (
                  <span className="text-xs font-semibold text-green-700 bg-green-100 px-2.5 py-1 rounded-full">Listed by {car.agency?.name}</span>
                ) : (
                  <span className="text-xs font-semibold text-amber-700 bg-amber-100 px-2.5 py-1 rounded-full">Not taking bookings right now</span>
                )}
              </div>
              <h2 className="mt-3">{car.title}</h2>
              <p className="flex items-center gap-2 mt-1">
                <img src={assets.pin} alt="" width={16} />
                {car.address}, {car.city}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
                <Spec icon={assets.transmission} label="Gearbox" value={car.specs.transmission} />
                <Spec icon={assets.seats} label="Seats" value={car.specs.seats} />
                <Spec icon={assets.fuelType} label="Fuel" value={car.specs.fuelType} />
                <Spec icon={assets.odometer} label="Driven" value={`${fmt(car.odometer)} km`} />
              </div>
              <h4 className="mt-8 mb-2">About this car</h4>
              <p>{car.description}</p>
              {car.features?.length > 0 && (
                <>
                  <h4 className="mt-8 mb-3">Features</h4>
                  <ul className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {car.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2 text-sm font-semibold text-textColor">
                        <span className="h-5 w-5 rounded-full bg-primaryOne text-solid text-[11px] flexCenter">✓</span>
                        {feature}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>

            {/* AGENCY */}
            <div className="card p-6">
              <h4>Listed by {car.agency?.name}</h4>
              <p className="text-sm mt-1">{car.agency?.city}. Call or email the agency for test drives, buying, or questions about this car.</p>
              <div className="flex flex-wrap gap-3 mt-4">
                <a href={`tel:${car.agency?.contact?.replace(/\s/g, "")}`} className="btn-outline flex items-center gap-2 !py-2">
                  <img src={assets.phone} alt="" width={15} /> {car.agency?.contact}
                </a>
                <a href={`mailto:${car.agency?.email}?subject=${encodeURIComponent(`About ${car.title}`)}`} className="btn-outline flex items-center gap-2 !py-2">
                  <img src={assets.mail} alt="" width={15} /> {car.agency?.email}
                </a>
              </div>
            </div>
          </div>

          {/* GALLERY + BOOKING */}
          <div className="flex-[4] flex flex-col gap-6 md:sticky md:top-20 self-start w-full">
            <div className="card p-4">
              <CarImages car={car} />
            </div>
            <form onSubmit={onSubmit} className="card p-5">
              <div className="flexBetween items-end">
                {car.price?.rent ? (
                  <h3 className="text-solid">{currency}{fmt(car.price.rent)}<span className="text-sm text-gray-50 font-medium"> / day</span></h3>
                ) : (
                  <h4>For sale only</h4>
                )}
                {car.price?.sale ? (
                  <p className="text-sm text-right">Buy for <span className="font-bold text-black">{currency}{fmt(car.price.sale)}</span></p>
                ) : null}
              </div>
              {canRent ? (
                <>
                  <div className="mt-4">
                    <DateRangePicker
                      pickUp={pickUpDate}
                      dropOff={dropOffDate}
                      onChange={({ pickUp, dropOff }) => {
                        setPickUpDate(pickUp);
                        setDropOffDate(dropOff);
                        setQuote(null);
                      }}
                    />
                  </div>
                  {days > 0 && (
                    <dl className="mt-4 flex flex-col gap-2 text-sm">
                      <div className="flexBetween"><dt>{currency}{fmt(car.price.rent)} × {days} day{days > 1 ? "s" : ""}</dt><dd className="font-semibold text-black">{currency}{fmt(car.price.rent * days)}</dd></div>
                      <div className="flexBetween border-t border-slate-900/5 pt-2"><dt className="font-bold text-black">Total</dt><dd className="font-bold text-black">{currency}{fmt(quote?.totalPrice ?? car.price.rent * days)}</dd></div>
                    </dl>
                  )}
                  {quote && (
                    <p className={`mt-3 text-sm font-semibold ${quote.isAvailable ? "text-green-700" : "text-red-600"}`}>
                      {quote.isAvailable ? "✓ Free on these dates" : "✕ Already booked on these dates"}
                    </p>
                  )}
                  <button type="submit" disabled={busy} className="btn-solid w-full mt-4 !rounded-xl disabled:opacity-60">
                    {busy ? "Please wait…" : quote?.isAvailable ? (user ? "Book now" : "Sign in to book") : "Check availability"}
                  </button>
                  <p className="text-xs text-center mt-3">No charge yet. Pay online from My Bookings or pay the agency at pick-up.</p>
                </>
              ) : (
                <p className="mt-4 text-sm">
                  {car.price?.rent ? "This car is not taking bookings right now." : "This car is for sale. Contact the agency below to see it."}
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CarDetails;
