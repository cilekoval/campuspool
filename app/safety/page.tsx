export default function SafetyPage() {
  return (
    <main style={{ padding: 40, fontFamily: "sans-serif", maxWidth: 800, margin: "0 auto" }}>
      <h1>Safety and rules</h1>
      <p>
        CampusPool connects Berkeley students who are heading the same way.
        It is a student pilot project, not a taxi or rideshare company.
        Drivers and riders arrange trips between themselves.
      </p>
      <h2>Who can use it</h2>
      <p>Only people with a @berkeley.edu email can sign up. Use your real name on your profile.</p>
      <h2>Meeting up</h2>
      <p>
        Meet at a public, well-lit place on or near campus. Confirm the
        meeting point, time, and cost in the ride chat before you go.
        Tell a friend where you are going.
      </p>
      <h2>Money</h2>
      <p>
        CampusPool does not take payments. For Uber-share rides, split the
        actual Uber cost with the group. For driver offers, agree the price
        per seat in chat before the trip. Never pay in advance to someone
        you do not know.
      </p>
      <h2>If something feels wrong</h2>
      <p>
        You can leave a ride at any time, block a user from their profile,
        and report them with the reason. Trust your instincts and do not
        get in a car you are not comfortable with.
      </p>
      <h2>Be a good rider and driver</h2>
      <p>
        Show up on time, message if you are running late, cancel early if
        your plans change, and rate honestly after the ride.
      </p>
      <p><a href="/rides">Browse open rides</a></p>
    </main>
  );
}
