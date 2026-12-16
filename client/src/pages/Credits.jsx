import React from "react";
import PageHeader from "../components/PageHeader";
import { photoCredits } from "../assets/credits";

const Credits = () => (
  <>
    <PageHeader
      eyebrow="Credits"
      title="Photo credits"
      text="Every photo on Rentroo comes from Wikimedia Commons under a free licence. Thank you to the photographers below."
      crumbs={[{ label: "Photo credits" }]}
    />
    <section className="max-padd-container pb-20">
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-primary text-left text-xs uppercase tracking-wide text-gray-50">
            <tr>
              <th className="px-4 py-3">Photo</th>
              <th className="px-4 py-3">Author</th>
              <th className="px-4 py-3">Licence</th>
              <th className="px-4 py-3">Changes</th>
            </tr>
          </thead>
          <tbody>
            {photoCredits.map((c) => (
              <tr key={c.file} className="border-t border-slate-900/5">
                <td className="px-4 py-3">
                  <a href={c.source} target="_blank" rel="noreferrer" className="text-solid hover:underline">{c.file.replace(".webp", "")}</a>
                </td>
                <td className="px-4 py-3">{c.author}</td>
                <td className="px-4 py-3">
                  {c.licenceUrl ? <a href={c.licenceUrl} target="_blank" rel="noreferrer" className="hover:underline">{c.licence}</a> : c.licence}
                </td>
                <td className="px-4 py-3 text-gray-50">{c.changes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  </>
);

export default Credits;
