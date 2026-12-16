import React, {useEffect, useState} from 'react'
import { assets } from '../assets/data'
import Title from '../components/Title'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { SignInButton } from '@clerk/clerk-react'


const MyBookings = () => {
  const {currency, user, axios, getToken} = useAppContext()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  const getUserBooking = async ()=>{
    try {
      const {data} = await axios.get('/api/bookings/user', {headers: {Authorization: `Bearer ${await getToken()}`}})
      setBookings(data.bookings)
    } catch (error) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }

  const cancelBooking = async (bookingId)=>{
    try {
      const {data} = await axios.post(`/api/bookings/${bookingId}/cancel`, {}, {headers: {Authorization: `Bearer ${await getToken()}`}})
      toast.success(data.message)
      getUserBooking()
    } catch (error) {
      toast.error(error.message)
    }
  }

  // Load Razorpay checkout script once
  const loadRazorpay = ()=> new Promise((resolve)=>{
    if(window.Razorpay) return resolve(true)
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = ()=> resolve(true)
    script.onerror = ()=> resolve(false)
    document.body.appendChild(script)
  })

  // RAZORPAY PAYMENT
  const handlePayment = async (bookingId)=>{
    try {
      const loaded = await loadRazorpay()
      if(!loaded){
        return toast.error("Could not load Razorpay. Check your connection.")
      }

      const {data} = await axios.post('/api/bookings/razorpay/order', {bookingId}, {headers: {Authorization: `Bearer ${await getToken()}`}})

      const razorpay = new window.Razorpay({
        key: data.key,
        amount: data.order.amount,
        currency: data.order.currency,
        order_id: data.order.id,
        name: "Rentroo",
        description: `${data.carTitle} · ${data.agencyName}`,
        prefill: {
          name: user?.fullName || "",
          email: user?.primaryEmailAddress?.emailAddress || "",
        },
        theme: {color: "#2563eb"},
        handler: async (response)=>{
          try {
            const {data: verify} = await axios.post('/api/bookings/razorpay/verify', {bookingId, ...response}, {headers: {Authorization: `Bearer ${await getToken()}`}})
            toast.success(verify.message)
            getUserBooking()
          } catch (error) {
            toast.error(error.message)
          }
        },
      })
      razorpay.on('payment.failed', (response)=> toast.error(response.error?.description || "Payment failed"))
      razorpay.open()
    } catch (error) {
      toast.error(error.message)
    }
  }

  useEffect(()=>{
    if(user){
      getUserBooking()
    }
  }, [user]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className='bg-primary py-16 pt-28'>
      <div className='max-padd-container'>
       <Title
        title2={"My Bookings"}
        title2Styles={"text-4xl"}
        titleStyles={"mb-10"}
      />
        {user && bookings.some((b) => !b.isPaid && b.status !== 'cancelled') && (
          <p className='card px-5 py-3 mb-4 text-sm'>
            Online payments on this demo use Razorpay <strong>test mode</strong>. Pay with the UPI ID <code className='font-semibold text-black'>success@razorpay</code> or a Razorpay test card. No real money is charged.
          </p>
        )}
        {!user && (
          <div className='card p-10 text-center'>
            <h4>Sign in to see your bookings</h4>
            <p className='mt-1'>Your bookings and payments are saved to your account.</p>
            <SignInButton mode='modal'><button className='btn-solid mt-5'>Sign in</button></SignInButton>
          </div>
        )}
        {user && loading && <div className='card h-40 animate-pulse' />}
        {user && !loading && bookings.length === 0 && (
          <div className='card p-10 text-center'>
            <h4>No bookings yet</h4>
            <p className='mt-1'>Pick a car, choose your dates and it will show up here.</p>
            <Link to='/listing' className='btn-solid inline-block mt-5'>Browse cars</Link>
          </div>
        )}
        {bookings?.map((booking)=>(
          <div key={booking._id} className='card p-3 pr-5 mt-4 transition hover:shadow-lift'>
            {/* Car List */}
            <div className='flexStart gap-3 mb-3'>
              <div className='bg-primaryOne rounded-xl overflow-hidden h-20 w-32 shrink-0'>
                <img src={booking.car?.images?.[0]} alt="" className='h-full w-full object-cover'/>
              </div>
              <div>
                <h5 className='capitalize line-clamp-1'>{booking.car?.title || 'Car removed'}</h5>
                <div className='flex gap-4'>
                  <div className='flex items-center gap-x-2'>
                    <h5>Seats</h5>
                    <p>{booking.car?.specs?.seats}</p>
                  </div>
                  <div className='flex items-center gap-x-2'>
                    <h5>Total:</h5>
                    <p className='text-solid font-bold text-sm'>{currency}{Number(booking.totalPrice).toLocaleString('en-IN')}</p>
                  </div>
                </div>
                <p className='flex place-items-baseline gap-1 mt-0.5'>
                  <img src={assets.pin} alt="" width={13} />
                  {booking.car?.address}{booking.agency?.contact ? ` · Agency: ${booking.agency.contact}` : ''}
                </p>
              </div>
            </div>
            {/* Booking Summary */}
            <div className='flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3 border-t border-slate-900/5 pt-3'>
              <div className='flex gap-2 gap-x-4 flex-wrap'>
                <div className='flex items-center gap-x-2'>
                  <h5>Booking ID:</h5>
                  <p className='text-gray-400 text-xs'>{booking._id}</p>
                </div>
                <div className='flex items-center gap-x-2'>
                  <h5>Pick-Up:</h5>
                  <p className='text-gray-400 text-xs'>{new Date(booking.pickUpDate).toLocaleDateString('en-IN', {weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'})}</p>
                </div>
                <div className='flex items-center gap-x-2'>
                  <h5>Drop-Off:</h5>
                  <p className='text-gray-400 text-xs'>{new Date(booking.dropOffDate).toLocaleDateString('en-IN', {weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'})}</p>
                </div>
              </div>
              <div className='flex gap-2 gap-x-3'>
                <div className='flex items-center gap-x-2'>
                  <h5>Payment:</h5>
                  <div className='flex items-center gap-1'>
                    <span className={`min-w-2.5 h-2.5 rounded-full ${
                      booking.isPaid ? "bg-green-500" : "bg-yellow-500"
                    }`} />
                    <p className={booking.isPaid ? 'text-green-700 font-semibold' : 'text-amber-700 font-semibold'}>{booking.isPaid ? "Paid" : "Unpaid"}</p>
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold capitalize ${
                  booking.status === 'confirmed' ? 'bg-green-100 text-green-700' : booking.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                }`}>{booking.status}</span>
                {!booking.isPaid && booking.status !== 'cancelled' && (
                  <>
                    <button onClick={()=> handlePayment(booking._id)} className='btn-solid !py-1.5 !px-4 !text-xs'>Pay now</button>
                    <button onClick={()=> cancelBooking(booking._id)} className='btn-outline !py-1.5 !px-4 !text-xs'>Cancel</button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default MyBookings