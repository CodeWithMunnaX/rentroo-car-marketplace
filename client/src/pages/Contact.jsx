import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { assets } from '../assets/data'
import { useAppContext } from '../context/AppContext'

const TOPICS = ["Booking help", "Listing my agency", "Report a problem", "Something else"]

const Field = ({ id, label, children }) => (
  <div className='flex flex-col gap-1.5'>
    <label htmlFor={id} className='text-sm font-semibold text-black'>{label}</label>
    {children}
  </div>
)

const inputClass = 'h-11 px-4 rounded-xl border border-slate-200 bg-white outline-none focus:border-solid focus:ring-4 focus:ring-solid/10 transition text-sm'

const Contact = () => {
  const { axios, user } = useAppContext()
  const empty = () => ({
    name: user?.fullName || '',
    email: user?.primaryEmailAddress?.emailAddress || '',
    topic: TOPICS[0],
    message: '',
    website: '',
  })
  const [form, setForm] = useState(empty)
  const [sending, setSending] = useState(false)
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const onSubmit = async (e) => {
    e.preventDefault()
    setSending(true)
    try {
      const { data } = await axios.post('/api/contact', form)
      toast.success(data.message)
      setForm(empty())
    } catch (error) {
      toast.error(error.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="bg-gradient-to-b from-primaryOne to-white pt-28 pb-20">
      <div className="max-padd-container grid lg:grid-cols-2 gap-12 items-start">
        <div>
          <span className="eyebrow">Contact</span>
          <h1 className="mt-2">How can we help?</h1>
          <p className="mt-3 text-base max-w-lg">
            Questions about a specific car, pick-up or a paid booking are fastest with the agency itself.
            Their phone and email are on every car page and in My Bookings.
          </p>
          <div className="mt-8 grid sm:grid-cols-2 gap-4">
            <Link to="/help" className="card p-5 hover:shadow-lift transition">
              <h5>Read the FAQ</h5>
              <p className="text-sm mt-1">Booking, payments, cancelling and documents.</p>
            </Link>
            <Link to="/my-bookings" className="card p-5 hover:shadow-lift transition">
              <h5>Find your agency's number</h5>
              <p className="text-sm mt-1">Open My Bookings to see who to call.</p>
            </Link>
          </div>
          <img src={assets.keys} alt="Car keys being handed over" className="hidden lg:block mt-8 rounded-3xl w-full aspect-[16/9] object-cover" loading="lazy" />
        </div>

        <form onSubmit={onSubmit} className="card p-6 md:p-8 flex flex-col gap-5">
          <h3>Send us a message</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field id="name" label="Your name">
              <input id="name" value={form.name} onChange={set('name')} className={inputClass} required minLength={2} maxLength={80} autoComplete="name" />
            </Field>
            <Field id="email" label="Email">
              <input id="email" type="email" value={form.email} onChange={set('email')} className={inputClass} required maxLength={120} autoComplete="email" />
            </Field>
          </div>
          <Field id="topic" label="Topic">
            <select id="topic" value={form.topic} onChange={set('topic')} className={inputClass}>
              {TOPICS.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field id="message" label="Message">
            <textarea id="message" rows={6} value={form.message} onChange={set('message')} required minLength={10} maxLength={2000}
              className="p-4 rounded-xl border border-slate-200 bg-white outline-none focus:border-solid focus:ring-4 focus:ring-solid/10 transition text-sm resize-none"
              placeholder="Include your booking ID if it's about a booking." />
          </Field>
          {/* Honeypot: hidden from people, filled by bots */}
          <input type="text" name="website" value={form.website} onChange={set('website')} tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
          <button type="submit" disabled={sending} className="btn-solid !rounded-xl disabled:opacity-60">
            {sending ? 'Sending…' : 'Send message'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default Contact
