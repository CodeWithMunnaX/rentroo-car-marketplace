import React, { useState } from 'react'

const CarImages = ({ car }) => {
  const [index, setIndex] = useState(0)
  const image = car.images[index] || car.images[0]

  return (
    <div className='flex flex-col gap-3'>
      <div className='rounded-2xl overflow-hidden bg-primaryOne aspect-[16/10]'>
        <img src={image} alt={car.title} loading='eager' className='h-full w-full object-cover' />
      </div>
      {car.images.length > 1 && (
        <div className='grid grid-cols-4 gap-3'>
          {car.images.map((item, i) => (
            <button
              key={item + i}
              onClick={() => setIndex(i)}
              type='button'
              aria-label={`Show photo ${i + 1}`}
              className={`rounded-xl overflow-hidden aspect-[4/3] transition ${i === index ? 'ring-2 ring-solid ring-offset-2' : 'opacity-80 hover:opacity-100'}`}
            >
              <img src={item} alt="" className='h-full w-full object-cover' loading='lazy' />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default CarImages
