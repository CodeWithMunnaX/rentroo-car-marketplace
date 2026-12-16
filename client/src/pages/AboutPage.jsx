import React from "react";
import { Link } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import About from "../components/About";
import { assets } from "../assets/data";

const sides = [
  {
    title: "For people who need a car",
    points: [
      "Search by city, type, fuel and daily price",
      "See if a car is free for your dates before booking",
      "Pay online with Razorpay or pay the agency at pick-up",
      "Cancel unpaid bookings yourself from My Bookings",
    ],
    cta: ["Rent a car", "/listing"],
  },
  {
    title: "For rental agencies",
    points: [
      "Register an agency in a minute and list cars with photos",
      "Rent, sell, or both: set a daily rent and/or a sale price",
      "Confirm or decline bookings and hide cars that are out",
      "Track bookings and online payments on one dashboard",
    ],
    cta: ["List your cars", "/partners"],
  },
];

const stack = [
  ["Frontend", "React 19, Vite, Tailwind CSS, React Router"],
  ["Sign-in", "Clerk (Google and email), synced to the database by a signed webhook"],
  ["Backend", "Node.js, Express 5, MongoDB with Mongoose"],
  ["Payments", "Razorpay orders with server-side signature checks (test mode on this demo)"],
  ["Photos", "Cloudinary, uploads limited to signed-in agency owners"],
  ["Quality", "API tests for every route, GitHub Actions CI, Helmet, CORS allow-list, rate limits"],
];

const AboutPage = () => (
  <>
    <PageHeader
      eyebrow="About Rentroo"
      title="A marketplace for local car rental agencies"
      text="Small rental agencies have good cars but no simple way to take bookings online. Rentroo gives them one, and gives drivers one place to compare cars, prices and dates."
      crumbs={[{ label: "About" }]}
    />

    <div className="max-padd-container">
      <img src={assets.highway} alt="A highway at sunset" className="w-full aspect-[21/8] object-cover rounded-3xl" />
    </div>

    <section className="max-padd-container py-16 grid md:grid-cols-2 gap-6">
      {sides.map((side) => (
        <div key={side.title} className="card p-8">
          <h3>{side.title}</h3>
          <ul className="mt-5 flex flex-col gap-3">
            {side.points.map((p) => (
              <li key={p} className="flex gap-3">
                <span className="h-6 w-6 shrink-0 rounded-full bg-primaryOne text-solid text-xs font-bold flexCenter">✓</span>
                <span>{p}</span>
              </li>
            ))}
          </ul>
          <Link to={side.cta[1]} className="btn-solid inline-block mt-7">{side.cta[0]}</Link>
        </div>
      ))}
    </section>

    <About />

    <section className="max-padd-container py-12 pb-20">
      <div className="card p-8 md:p-10">
        <span className="eyebrow">How it's built</span>
        <h2 className="mt-2">Under the hood</h2>
        <p className="mt-2 max-w-2xl">
          Rentroo is a full-stack portfolio project by Munna Kumar. The cars and agencies on this demo are sample data,
          and payments run in Razorpay test mode, so you can try the whole flow without spending money.
        </p>
        <dl className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {stack.map(([k, v]) => (
            <div key={k} className="rounded-2xl bg-primary p-5">
              <dt className="text-xs font-bold uppercase tracking-wide text-solid">{k}</dt>
              <dd className="mt-1 text-sm text-textColor">{v}</dd>
            </div>
          ))}
        </dl>
        <a href="https://github.com/CodeWithMunnaX/rentroo-car-marketplace" target="_blank" rel="noreferrer" className="btn-outline inline-block mt-8">
          View the code on GitHub
        </a>
      </div>
    </section>
  </>
);

export default AboutPage;
