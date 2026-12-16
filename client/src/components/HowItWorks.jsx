import React from "react";
import { Link } from "react-router-dom";
import { assets } from "../assets/data";

const steps = [
  { title: "Find a car", text: "Search your city, filter by type, fuel and price, and open any car to see photos, specs and the agency's details." },
  { title: "Check your dates", text: "Choose pick-up and drop-off. You'll see if the car is free and the exact total before booking." },
  { title: "Book and pay", text: "Book with your account. Pay online now with Razorpay, or pay the agency when you collect the car." },
  { title: "Pick up and drive", text: "The agency confirms your booking. Carry your driving licence and an ID, check the car, and go." },
];

const HowItWorks = () => (
  <section className="bg-primary py-16 xl:py-24">
    <div className="max-padd-container grid lg:grid-cols-[1fr_1.1fr] gap-12 items-center">
      <div>
        <span className="eyebrow">How it works</span>
        <h2 className="mt-2">From search to steering wheel in four steps</h2>
        <ol className="mt-8 flex flex-col gap-6">
          {steps.map((step, i) => (
            <li key={step.title} className="flex gap-4">
              <span className="h-10 w-10 shrink-0 rounded-full bg-solid text-white font-bold flexCenter">{i + 1}</span>
              <div>
                <h4>{step.title}</h4>
                <p className="mt-1">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap gap-3 mt-8">
          <Link to="/listing" className="btn-solid">Browse cars</Link>
          <Link to="/help" className="btn-outline bg-white">Read the FAQ</Link>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <img src={assets.cityDrive} alt="A car driving on a city street" className="col-span-2 rounded-3xl w-full aspect-[16/9] object-cover" loading="lazy" />
        <img src={assets.highway} alt="Highway at sunset" className="rounded-3xl w-full aspect-square object-cover" loading="lazy" />
        <img src={assets.carInterior} alt="Inside a car, dashboard and steering wheel" className="rounded-3xl w-full aspect-square object-cover" loading="lazy" />
      </div>
    </div>
  </section>
);

export default HowItWorks;
