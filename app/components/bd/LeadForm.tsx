export default function LeadForm({ citySlug, cityName, count, need }: { citySlug: string; cityName: string; count: number; need?: string }) {
  return (
    <form className="side" id="match" action="/api/lead" method="post">
      <h3>Get matched with a dentist</h3>
      <p className="s">Tell us what you need. {count === 1 ? `The ${cityName} practice contacts you.` : `Up to ${Math.min(3, count)} ${cityName} practices contact you.`}</p>
      <input type="hidden" name="city" value={citySlug} />
      <div className="hp" aria-hidden="true"><label htmlFor="lead-hp">Leave this empty</label><input id="lead-hp" name="company_url" tabIndex={-1} autoComplete="off" /></div>
      <label htmlFor="lead-zip">ZIP code</label>
      <input id="lead-zip" name="zip" inputMode="numeric" pattern="[0-9]{5}" maxLength={5} placeholder="92101" required />
      <label htmlFor="lead-need">What do you need?</label>
      <select id="lead-need" name="need" required>
        {need && <option>{need}</option>}
        <option>Checkup or cleaning</option><option>Emergency or toothache</option><option>Invisalign or braces</option><option>Implants or dentures</option><option>Cosmetic (veneers, whitening)</option>
      </select>
      <label htmlFor="lead-ins">Insurance</label>
      <select id="lead-ins" name="insurance" required>
        <option>Private or employer plan</option><option>Medi-Cal (Denti-Cal)</option><option>No insurance</option>
      </select>
      <label htmlFor="lead-when">How soon?</label>
      <select id="lead-when" name="timing" required>
        <option>This week</option><option>This month</option><option>Just researching</option>
      </select>
      <label htmlFor="lead-contact">Mobile or email</label>
      <input id="lead-contact" name="contact" placeholder="(555) 555-0123" required />
      <label className="check"><input type="checkbox" name="consent" required /><span>I agree that up to three dental practices in my area may contact me about this request. {`We are not a dental practice or an insurer.`} <a href="/privacy">Privacy</a></span></label>
      <br />
      <button className="btn full" type="submit">Match me</button>
    </form>
  );
}
