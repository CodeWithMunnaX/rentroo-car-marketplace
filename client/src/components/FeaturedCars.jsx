import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import Item from "./Item";
import { useAppContext } from "../context/AppContext";

const FeaturedCars = () => {
  const { cars, carsLoading } = useAppContext();
  // Newest rentals first, at most one per model so the row feels varied
  const featured = useMemo(() => cars.filter((c) => c.price?.rent).slice(0, 8), [cars]);

  return (
    <section className="max-padd-container py-16 xl:py-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="eyebrow">Available now</span>
          <h2 className="mt-2">Cars you can book this week</h2>
          <p className="mt-2 max-w-xl">Hatchbacks for the city, 7-seaters for family trips and SUVs for the hills. Prices are per day and set by each agency.</p>
        </div>
        <Link to="/listing" className="btn-outline shrink-0 self-start md:self-auto">See all {cars.length || ""} cars →</Link>
      </div>
      {carsLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="card h-80 animate-pulse" />)}
        </div>
      ) : featured.length === 0 ? (
        <p className="card p-8 text-center">No cars are listed yet. Check back soon.</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featured.map((car) => <Item key={car._id} car={car} />)}
        </div>
      )}
    </section>
  );
};

export default FeaturedCars;
