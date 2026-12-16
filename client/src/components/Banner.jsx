import React from 'react'
import { Link } from "react-router-dom"
import { assets } from '../assets/data'
import { useAppContext } from '../context/AppContext'

// Call to action for agencies: list your fleet
const Banner = () => {
  const { user, isOwner, setShowAgencyReg, navigate } = useAppContext()

  const start = () => {
    if (isOwner) navigate('/owner')
    else if (user) setShowAgencyReg(true)
    else navigate('/partners')
  }

  return (
    <section className='max-padd-container py-10'>
      <div className='relative overflow-hidden rounded-3xl'>
        <img src={assets.parkingRow} alt="" className='absolute inset-0 h-full w-full object-cover' loading='lazy' />
        <div className='absolute inset-0 bg-gradient-to-r from-black/85 via-black/65 to-black/20' />
        <div className='relative px-6 md:px-12 py-14 max-w-2xl text-white'>
          <span className='eyebrow !text-white/80'>For rental agencies</span>
          <h2 className='!text-white mt-3'>Run a rental agency? List your cars for free.</h2>
          <p className='!text-white/80 mt-3 text-base'>
            Add cars with photos and prices, accept or decline bookings, and see what you've earned, all from one dashboard.
          </p>
          <div className='flex flex-wrap gap-3 mt-7'>
            <button onClick={start} className='btn-white'>{isOwner ? 'Open dashboard' : 'List your cars'}</button>
            <Link to='/partners' className='btn-outline !text-white !border-white/30 hover:!bg-white/10'>How it works for agencies</Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Banner
