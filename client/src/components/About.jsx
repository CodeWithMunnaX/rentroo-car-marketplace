import React from 'react'
import { assets } from "../assets/data"

const points = [
  {
    title: "Check dates before you commit",
    text: "Pick your dates on the car's page. We check them against every booking for that car, so two people can never book the same car for the same days.",
  },
  {
    title: "Pay the way you like",
    text: "Pay online through Razorpay (UPI, cards, net banking) or choose to pay the agency when you pick up the car.",
  },
  {
    title: "Talk to the agency directly",
    text: "Every car shows the agency's phone number and email, so you can ask about the car, documents or delivery before you go.",
  },
  {
    title: "Cancel unpaid bookings yourself",
    text: "Plans changed? Cancel an unpaid booking from My Bookings in one tap and the dates open up for others.",
  },
]

const About = () => {
  return (
    <section className='max-padd-container py-16 xl:py-24'>
      <div className='grid lg:grid-cols-2 gap-12 items-center'>
        <div className='grid grid-cols-2 gap-4 order-2 lg:order-1'>
          <img src={assets.roadTrip} alt="Friends loading bags into a car for a road trip" className='rounded-3xl w-full aspect-[4/5] object-cover' loading='lazy' />
          <img src={assets.keys} alt="Car keys being handed over" className='rounded-3xl w-full aspect-[4/5] object-cover mt-10' loading='lazy' />
        </div>
        <div className='order-1 lg:order-2'>
          <span className='eyebrow'>Why book here</span>
          <h2 className='mt-2'>Simple rules, no surprises</h2>
          <p className='mt-3 text-base max-w-xl'>Rentroo is a marketplace: local agencies list their own cars and set their own prices. Here's what you can count on with every booking.</p>
          <div className='grid gap-5 sm:grid-cols-2 mt-8'>
            {points.map((item, i) => (
              <div key={item.title} className='flex gap-3'>
                <span className='h-8 w-8 shrink-0 rounded-full bg-primaryOne text-solid text-sm font-bold flexCenter'>{i + 1}</span>
                <div>
                  <h5>{item.title}</h5>
                  <p className='text-sm mt-1'>{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default About
