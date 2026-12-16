import React from 'react'
import { Link } from 'react-router-dom'
import { assets } from '../assets/data'
import { useAppContext } from '../context/AppContext'

const fmt = (value) => Number(value || 0).toLocaleString('en-IN')

const Item = ({ car }) => {
  const { currency } = useAppContext()

  return (
    <Link
      to={`/listing/${car._id}`}
      className='group flex flex-col h-full card overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-lift'
    >
      <div className='relative aspect-[16/10] overflow-hidden bg-primaryOne'>
        <img src={car.images[0]} alt={car.title} loading='lazy' className='h-full w-full object-cover transition duration-500 group-hover:scale-105' />
        <span className='absolute top-3 left-3 text-[11px] font-bold uppercase tracking-wide bg-white/95 text-black px-2.5 py-1 rounded-full'>
          {car.bodyType}
        </span>
        {!car.price?.rent && (
          <span className='absolute top-3 right-3 text-[11px] font-bold bg-black/80 text-white px-2.5 py-1 rounded-full'>For sale</span>
        )}
      </div>
      <div className='p-4 flex flex-col flex-1'>
        <h4 className='line-clamp-1'>{car.title}</h4>
        <p className='flex items-center gap-1 text-xs mt-0.5'>
          <img src={assets.pin} alt="" width={12} />
          {car.city}{car.agency?.name ? ` · ${car.agency.name}` : ''}
        </p>
        <div className='flex flex-wrap gap-x-4 gap-y-1 py-3 text-xs font-semibold text-textColor'>
          <span className='flex items-center gap-1.5'><img src={assets.transmission} alt="" width={14} />{car.specs.transmission}</span>
          <span className='flex items-center gap-1.5'><img src={assets.seats} alt="" width={14} />{car.specs.seats} seats</span>
          <span className='flex items-center gap-1.5'><img src={assets.fuelType} alt="" width={14} />{car.specs.fuelType}</span>
          <span className='flex items-center gap-1.5'><img src={assets.odometer} alt="" width={14} />{fmt(car.odometer)} km</span>
        </div>
        <div className='flexBetween mt-auto pt-3 border-t border-slate-900/5'>
          {car.price?.rent ? (
            <h5 className='text-solid'>{currency}{fmt(car.price.rent)}<span className='text-xs text-gray-50 font-medium'> / day</span></h5>
          ) : (
            <h5>{currency}{fmt(car.price?.sale)}</h5>
          )}
          {car.price?.rent && car.price?.sale ? (
            <p className='text-xs'>Buy {currency}{fmt(car.price.sale)}</p>
          ) : null}
        </div>
      </div>
    </Link>
  )
}

export default Item
