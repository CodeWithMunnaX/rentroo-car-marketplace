import React, { useMemo, useState } from 'react'
import { useSearchParams } from "react-router-dom"
import Item from "../components/Item"
import { useAppContext } from '../context/AppContext'

const PAGE_SIZE = 9

const RENT_RANGES = [
  { label: "Under ₹1,500 / day", min: 0, max: 1499 },
  { label: "₹1,500 – ₹2,500 / day", min: 1500, max: 2500 },
  { label: "₹2,500 – ₹5,000 / day", min: 2501, max: 5000 },
  { label: "Above ₹5,000 / day", min: 5001, max: Infinity },
]
const SALE_RANGES = [
  { label: "Under ₹5 lakh", min: 0, max: 499999 },
  { label: "₹5 – 10 lakh", min: 500000, max: 1000000 },
  { label: "₹10 – 20 lakh", min: 1000001, max: 2000000 },
  { label: "Above ₹20 lakh", min: 2000001, max: Infinity },
]

const toggle = (list, value) => list.includes(value) ? list.filter((v) => v !== value) : [...list, value]

const FilterGroup = ({ title, options, selected, onChange }) => (
  <fieldset className='p-4 bg-primary rounded-xl'>
    <legend className='sr-only'>{title}</legend>
    <h5 className='mb-3'>{title}</h5>
    {options.map(({ value, label, count }) => (
      <label key={value} className="flex items-center gap-2 text-sm font-semibold text-gray-50 mb-1.5 cursor-pointer hover:text-solid">
        <input type="checkbox" className="accent-solid" checked={selected.includes(value)} onChange={() => onChange(value)} />
        <span className='flex-1'>{label}</span>
        {count !== undefined && <span className='text-xs text-gray-50'>{count}</span>}
      </label>
    ))}
  </fieldset>
)

const Listing = () => {
  const { cars, carsLoading, searchQuery, setSearchQuery } = useAppContext()
  const [searchParams, setSearchParams] = useSearchParams()
  const destination = (searchParams.get("destination") || "").trim()
  const mode = searchParams.get("mode") === "buy" ? "buy" : "rent"

  const [bodyTypes, setBodyTypes] = useState([])
  const [cities, setCities] = useState([])
  const [fuels, setFuels] = useState([])
  const [priceRanges, setPriceRanges] = useState([])
  const [sort, setSort] = useState("newest")
  const [page, setPage] = useState(1)

  const priceOf = (car) => mode === "rent" ? car.price?.rent : car.price?.sale
  const ranges = mode === "rent" ? RENT_RANGES : SALE_RANGES
  const inMode = useMemo(() => cars.filter((c) => priceOf(c)), [cars, mode]) // eslint-disable-line react-hooks/exhaustive-deps

  const countBy = (key) => inMode.reduce((acc, c) => ({ ...acc, [key(c)]: (acc[key(c)] || 0) + 1 }), {})
  const cityCounts = countBy((c) => c.city)
  const typeCounts = countBy((c) => c.bodyType)
  const fuelCounts = countBy((c) => c.specs.fuelType)
  const asOptions = (counts) => Object.keys(counts).sort().map((value) => ({ value, label: value, count: counts[value] }))

  const filtered = useMemo(() => {
    const q = (searchQuery || "").toLowerCase().trim()
    const dest = destination.toLowerCase()
    const list = inMode.filter((car) =>
      (!dest || car.city.toLowerCase().includes(dest)) &&
      (cities.length === 0 || cities.includes(car.city)) &&
      (bodyTypes.length === 0 || bodyTypes.includes(car.bodyType)) &&
      (fuels.length === 0 || fuels.includes(car.specs.fuelType)) &&
      (priceRanges.length === 0 || priceRanges.some((i) => priceOf(car) >= ranges[i].min && priceOf(car) <= ranges[i].max)) &&
      (!q || [car.title, car.city, car.bodyType, car.agency?.name].some((v) => (v || "").toLowerCase().includes(q)))
    )
    if (sort === "low") list.sort((a, b) => priceOf(a) - priceOf(b))
    if (sort === "high") list.sort((a, b) => priceOf(b) - priceOf(a))
    return list
  }, [inMode, destination, cities, bodyTypes, fuels, priceRanges, sort, searchQuery]) // eslint-disable-line react-hooks/exhaustive-deps

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const current = Math.min(page, totalPages)
  const shown = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)
  const hasFilters = destination || cities.length || bodyTypes.length || fuels.length || priceRanges.length || searchQuery

  const change = (setter) => (value) => { setter((prev) => toggle(prev, value)); setPage(1) }
  const setMode = (next) => {
    const params = new URLSearchParams(searchParams)
    if (next === "buy") params.set("mode", "buy")
    else params.delete("mode")
    setSearchParams(params)
    setPriceRanges([])
    setPage(1)
  }
  const clearAll = () => {
    setCities([]); setBodyTypes([]); setFuels([]); setPriceRanges([]); setSearchQuery(""); setPage(1)
    const params = new URLSearchParams(searchParams)
    params.delete("destination")
    setSearchParams(params)
  }

  return (
    <div className='bg-primary'>
      <div className='max-padd-container pt-24 pb-16'>
        <div className='flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6'>
          <div>
            <span className='eyebrow'>{mode === "rent" ? "Self-drive rentals" : "Cars for sale"}</span>
            <h2 className='mt-1'>
              {destination ? `Cars in ${destination}` : mode === "rent" ? "Rent a car" : "Buy a car"}
            </h2>
            <p className='mt-1'>{carsLoading ? "Loading cars…" : `${filtered.length} car${filtered.length === 1 ? "" : "s"} match`}</p>
          </div>
          <div className='flex items-center gap-3'>
            <div className='flex rounded-full bg-white ring-1 ring-slate-900/10 p-1' role="tablist">
              {["rent", "buy"].map((m) => (
                <button key={m} role="tab" aria-selected={mode === m} onClick={() => setMode(m)}
                  className={`px-4 py-1.5 rounded-full text-sm font-semibold capitalize cursor-pointer transition ${mode === m ? "bg-solid text-white" : "text-textColor hover:text-solid"}`}>
                  {m}
                </button>
              ))}
            </div>
            <label className='sr-only' htmlFor='sort'>Sort</label>
            <select id='sort' value={sort} onChange={(e) => setSort(e.target.value)} className='bg-white ring-1 ring-slate-900/10 outline-none text-sm font-semibold h-9 rounded-full px-3'>
              <option value="newest">Newest first</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
            </select>
          </div>
        </div>

        <div className='flex flex-col lg:flex-row gap-6'>
          <aside className='lg:w-64 shrink-0 card p-4 flex flex-col gap-4 self-start lg:sticky lg:top-20'>
            <div className='flexBetween'>
              <h4>Filters</h4>
              {hasFilters ? <button onClick={clearAll} className='text-xs font-semibold text-solid cursor-pointer'>Clear all</button> : null}
            </div>
            <FilterGroup title="City" options={asOptions(cityCounts)} selected={cities} onChange={change(setCities)} />
            <FilterGroup title="Car type" options={asOptions(typeCounts)} selected={bodyTypes} onChange={change(setBodyTypes)} />
            <FilterGroup title="Fuel" options={asOptions(fuelCounts)} selected={fuels} onChange={change(setFuels)} />
            <FilterGroup
              title={mode === "rent" ? "Daily rent" : "Price"}
              options={ranges.map((r, i) => ({ value: i, label: r.label }))}
              selected={priceRanges}
              onChange={change(setPriceRanges)}
            />
          </aside>

          <section className='flex-1'>
            {carsLoading ? (
              <div className='grid sm:grid-cols-2 xl:grid-cols-3 gap-6'>
                {Array.from({ length: 6 }).map((_, i) => <div key={i} className='card h-80 animate-pulse' />)}
              </div>
            ) : shown.length > 0 ? (
              <div className='grid sm:grid-cols-2 xl:grid-cols-3 gap-6'>
                {shown.map((car) => <Item key={car._id} car={car} />)}
              </div>
            ) : (
              <div className='card p-10 text-center'>
                <h4>No cars match these filters</h4>
                <p className='mt-1'>Try another city or remove a filter.</p>
                <button onClick={clearAll} className='btn-solid mt-5'>Clear filters</button>
              </div>
            )}

            {totalPages > 1 && (
              <nav className='flexCenter flex-wrap mt-10 gap-2' aria-label="Pages">
                <button disabled={current === 1} onClick={() => setPage(current - 1)} className='btn-outline !py-1 !px-3 disabled:opacity-40'>Previous</button>
                {Array.from({ length: totalPages }, (_, i) => (
                  <button key={i} onClick={() => setPage(i + 1)} aria-current={current === i + 1 ? "page" : undefined}
                    className={`h-8 w-8 rounded-full text-sm font-semibold cursor-pointer ${current === i + 1 ? "bg-solid text-white" : "bg-white ring-1 ring-slate-900/10"}`}>
                    {i + 1}
                  </button>
                ))}
                <button disabled={current === totalPages} onClick={() => setPage(current + 1)} className='btn-outline !py-1 !px-3 disabled:opacity-40'>Next</button>
              </nav>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}

export default Listing
